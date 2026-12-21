import json
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import DiningTable, MenuItem, Order, OrderItem, RestaurantSettings
from ..schemas import (
    OrderCheckoutRequest,
    OrderCreate,
    OrderDiscountRequest,
    OrderItemCreate,
    OrderItemOut,
    OrderItemUpdate,
    OrderOut,
)
from ..ws import ws_manager

router = APIRouter(prefix="/api/orders", tags=["Orders & Checkout"])


def get_tax_rate(db: Session) -> float:
    settings = db.query(RestaurantSettings).first()
    return settings.tax_rate if settings else 0.0825


def recalculate_order(order: Order, db: Session) -> None:
    active_items = [i for i in order.items if i.status != "void"]
    raw_subtotal = sum((i.unit_price + i.extra_price) * i.qty for i in active_items)
    discounted_sub = max(0.0, raw_subtotal - (order.discount_amount or 0.0))
    tax = round(discounted_sub * get_tax_rate(db), 2)
    order.subtotal = round(raw_subtotal, 2)
    order.tax = tax
    order.total = round(discounted_sub + tax + (order.tip or 0.0), 2)


COURSE_LABELS = {
    0: "Drinks & Bar",
    1: "1st Course",
    2: "2nd Course",
    3: "3rd Course",
    4: "4th Course",
}


def serialize_order_item(item: OrderItem) -> OrderItemOut:
    return OrderItemOut(
        id=item.id,
        menu_item_id=item.menu_item_id,
        name=item.name,
        course=item.course,
        course_order=item.course_order if item.course_order is not None else 2,
        report_group=item.report_group,
        station=item.station,
        qty=item.qty,
        unit_price=item.unit_price,
        extra_price=item.extra_price,
        modifiers=json.loads(item.modifiers_json or "[]"),
        note=item.note,
        status=item.status,
        fired_at=item.fired_at,
    )


def serialize_order(order: Order) -> OrderOut:
    return OrderOut(
        id=order.id,
        order_number=order.order_number,
        channel=order.channel,
        table_id=order.table_id,
        destination_label=order.destination_label,
        customer_name=order.customer_name,
        guests=order.guests,
        server_id=order.server_id,
        server_name=order.server.short_name if order.server else None,
        status=order.status,
        rush=order.rush,
        discount_amount=order.discount_amount,
        subtotal=order.subtotal,
        tax=order.tax,
        tip=order.tip,
        total=order.total,
        payment_method=order.payment_method,
        opened_at=order.opened_at,
        closed_at=order.closed_at,
        items=[serialize_order_item(i) for i in order.items if i.status != "void"],
    )


def next_order_number(db: Session) -> str:
    last = db.query(Order).order_by(Order.id.desc()).first()
    if not last:
        return "#1050"
    digits = "".join(ch for ch in last.order_number if ch.isdigit())
    num = int(digits) + 1 if digits else 1050
    while db.query(Order).filter(Order.order_number == f"#{num}").first():
        num += 1
    return f"#{num}"


@router.get("", response_model=list[OrderOut])
def list_orders(
    active_only: bool = True,
    channel: str | None = None,
    table_id: int | None = None,
    db: Session = Depends(get_db),
):
    q = db.query(Order)
    if active_only:
        q = q.filter(Order.status.notin_(["paid", "void"]))
    if channel and channel != "All":
        q = q.filter(Order.channel == channel)
    if table_id is not None:
        q = q.filter(Order.table_id == table_id)
    orders = q.order_by(Order.opened_at.desc()).all()
    return [serialize_order(o) for o in orders]


@router.get("/{order_id}", response_model=OrderOut)
def get_order(order_id: int, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return serialize_order(order)


@router.post("", response_model=OrderOut, status_code=201)
async def create_order(payload: OrderCreate, db: Session = Depends(get_db)):
    dest = payload.destination_label
    table = None
    if payload.table_id is not None:
        table = db.query(DiningTable).filter(DiningTable.id == payload.table_id).first()
        if not table:
            raise HTTPException(status_code=404, detail="Dining table not found")
        if not dest:
            floor_name = table.floor.name if table.floor else ""
            dest = f"{table.code} • {floor_name}" if floor_name else table.code
        table.status = "occupied"
        table.guests = payload.guests
        table.server_id = payload.server_id or table.server_id
        table.seated_at = table.seated_at or datetime.now(timezone.utc)
    elif not dest:
        dest = "Counter Pickup" if payload.channel == "Takeout" else payload.channel

    order = Order(
        order_number=next_order_number(db),
        channel=payload.channel,
        table_id=payload.table_id,
        destination_label=dest,
        customer_name=payload.customer_name,
        guests=payload.guests,
        server_id=payload.server_id,
        status="open",
        rush=payload.rush,
    )
    db.add(order)
    db.commit()
    db.refresh(order)
    await ws_manager.broadcast("order_updated", {"order_id": order.id})
    if table:
        await ws_manager.broadcast("table_updated", {"table_id": table.id, "status": table.status})
    return serialize_order(order)


@router.post("/{order_id}/items", response_model=OrderOut)
async def add_order_item(order_id: int, payload: OrderItemCreate, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order.status in ("paid", "void"):
        raise HTTPException(status_code=400, detail="Cannot modify a closed order")

    mi = db.query(MenuItem).filter(MenuItem.id == payload.menu_item_id).first()
    if not mi:
        raise HTTPException(status_code=404, detail="Menu item not found")
    if not mi.in_stock:
        raise HTTPException(status_code=400, detail=f"{mi.name} is currently 86'd (out of stock)")

    course_order = (
        payload.course_order
        if payload.course_order is not None
        else (mi.category.default_course if (mi.category and mi.category.default_course is not None) else 2)
    )
    course_name = payload.course or COURSE_LABELS.get(course_order, "2nd Course")
    item = OrderItem(
        order_id=order.id,
        menu_item_id=mi.id,
        name=mi.name,
        course=course_name,
        course_order=course_order,
        report_group=mi.category.report_group if mi.category else "mains",
        station=mi.station,
        qty=payload.qty,
        unit_price=mi.price,
        extra_price=payload.extra_price,
        modifiers_json=json.dumps(payload.modifiers),
        note=payload.note,
        status="new",
    )
    db.add(item)
    db.flush()
    db.refresh(order)
    recalculate_order(order, db)
    db.commit()
    db.refresh(order)
    await ws_manager.broadcast("order_updated", {"order_id": order.id})
    return serialize_order(order)


@router.patch("/{order_id}/items/{item_id}", response_model=OrderOut)
async def update_order_item(
    order_id: int, item_id: int, payload: OrderItemUpdate, db: Session = Depends(get_db)
):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    item = db.query(OrderItem).filter(OrderItem.id == item_id, OrderItem.order_id == order_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Order item not found")

    if payload.qty is not None:
        item.qty = payload.qty
    if payload.note is not None:
        item.note = payload.note
    if payload.status is not None:
        item.status = payload.status
    if payload.course_order is not None:
        item.course_order = payload.course_order
        item.course = COURSE_LABELS.get(payload.course_order, item.course)

    db.flush()
    db.refresh(order)
    recalculate_order(order, db)
    db.commit()
    db.refresh(order)
    await ws_manager.broadcast("order_updated", {"order_id": order.id})
    return serialize_order(order)


@router.delete("/{order_id}/items/{item_id}", response_model=OrderOut)
async def remove_order_item(order_id: int, item_id: int, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    item = db.query(OrderItem).filter(OrderItem.id == item_id, OrderItem.order_id == order_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Order item not found")

    if item.status == "new":
        db.delete(item)
    else:
        item.status = "void"
    db.flush()
    db.refresh(order)
    recalculate_order(order, db)
    db.commit()
    db.refresh(order)
    await ws_manager.broadcast("order_updated", {"order_id": order.id})
    return serialize_order(order)


@router.post("/{order_id}/fire", response_model=OrderOut)
async def fire_to_kitchen(order_id: int, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    now = datetime.now(timezone.utc)
    fired = 0
    for item in order.items:
        if item.status == "new":
            item.status = "sent"
            item.fired_at = now
            fired += 1
    if fired > 0:
        order.status = "preparing"
    db.commit()
    db.refresh(order)
    await ws_manager.broadcast("kds_updated", {"order_id": order.id, "fired_count": fired})
    await ws_manager.broadcast("order_updated", {"order_id": order.id})
    return serialize_order(order)


@router.post("/{order_id}/discount", response_model=OrderOut)
async def apply_discount(order_id: int, payload: OrderDiscountRequest, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    order.discount_amount = payload.discount_amount
    recalculate_order(order, db)
    db.commit()
    db.refresh(order)
    await ws_manager.broadcast("order_updated", {"order_id": order.id})
    return serialize_order(order)


@router.post("/{order_id}/checkout", response_model=OrderOut)
async def checkout_order(order_id: int, payload: OrderCheckoutRequest, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order.status == "paid":
        raise HTTPException(status_code=400, detail="Order is already paid")

    if payload.discount_amount is not None:
        order.discount_amount = payload.discount_amount
    order.tip = round(payload.tip, 2)
    order.payment_method = payload.payment_method
    recalculate_order(order, db)
    order.status = "paid"
    order.closed_at = datetime.now(timezone.utc)

    table_id = order.table_id
    if order.table:
        order.table.status = "dirty"
        order.table.guests = 0
        order.table.seated_at = None

    db.commit()
    db.refresh(order)
    await ws_manager.broadcast("order_updated", {"order_id": order.id, "status": "paid"})
    if table_id:
        await ws_manager.broadcast("table_updated", {"table_id": table_id, "status": "dirty"})
    return serialize_order(order)

import json
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Order, OrderItem
from ..ws import ws_manager

router = APIRouter(prefix="/api/kds", tags=["Kitchen Display System"])


def ensure_utc(dt: datetime | None) -> datetime:
    if dt is None:
        return datetime.now(timezone.utc)
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt


@router.get("/tickets")
def list_kds_tickets(station: str | None = None, db: Session = Depends(get_db)):
    now = datetime.now(timezone.utc)
    orders = (
        db.query(Order)
        .filter(Order.status.in_(["open", "preparing"]))
        .order_by(Order.opened_at.asc())
        .all()
    )

    tickets = []
    for order in orders:
        kitchen_items = [
            i for i in order.items
            if i.status in ("sent", "done")
            and (not station or station == "All Stations" or i.station == station)
        ]
        # Only display orders that still have at least one pending ("sent") item
        if not any(i.status == "sent" for i in kitchen_items):
            continue

        fired_times = [ensure_utc(i.fired_at) for i in kitchen_items if i.fired_at]
        earliest = min(fired_times) if fired_times else ensure_utc(order.opened_at)
        elapsed_min = max(1, int((now - earliest).total_seconds() // 60))

        urgency = "late" if (elapsed_min >= 15 or order.rush) else ("warning" if elapsed_min >= 8 else "normal")
        primary_station = kitchen_items[0].station

        tickets.append(
            {
                "order_id": order.id,
                "order_number": order.order_number,
                "channel": order.channel,
                "destination": order.destination_label,
                "server": order.server.short_name if order.server else "Front",
                "elapsed_minutes": elapsed_min,
                "urgency": urgency,
                "station": primary_station,
                "rush": order.rush,
                "items": [
                    {
                        "id": i.id,
                        "qty": i.qty,
                        "name": i.name,
                        "station": i.station,
                        "mods": json.loads(i.modifiers_json or "[]") + ([i.note] if i.note else []),
                        "allergy": bool(i.note and "allerg" in i.note.lower()),
                        "done": i.status == "done",
                    }
                    for i in kitchen_items
                ],
            }
        )

    return tickets


@router.post("/items/{item_id}/toggle")
async def toggle_kds_item(item_id: int, db: Session = Depends(get_db)):
    item = db.query(OrderItem).filter(OrderItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Order item not found")
    if item.status == "done":
        item.status = "sent"
        item.completed_at = None
    else:
        item.status = "done"
        item.completed_at = datetime.now(timezone.utc)
    db.commit()
    await ws_manager.broadcast("kds_updated", {"order_id": item.order_id, "item_id": item.id})
    return {"item_id": item.id, "done": item.status == "done"}


@router.post("/tickets/{order_id}/bump")
async def bump_kds_ticket(order_id: int, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    now = datetime.now(timezone.utc)
    for item in order.items:
        if item.status == "sent":
            item.status = "done"
            item.completed_at = now

    order.status = "served" if order.channel == "Dine-In" else "ready"
    db.commit()
    await ws_manager.broadcast("kds_updated", {"order_id": order.id, "bumped": True})
    await ws_manager.broadcast("order_updated", {"order_id": order.id, "status": order.status})
    return {"order_id": order.id, "status": order.status}

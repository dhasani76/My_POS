import json
import re
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import ActivityLog, DiningTable, Floor, Order
from ..schemas import FloorCreate, FloorOut, FloorUpdate, TableCreate, TableOut, TableUpdate
from ..ws import ws_manager

router = APIRouter(prefix="/api/floors", tags=["Floors & Tables"])


def slugify(text: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return slug or "floor"


def serialize_table(tbl: DiningTable, active_orders_by_table: dict[int, Order]) -> TableOut:
    active_order = active_orders_by_table.get(tbl.id)
    return TableOut(
        id=tbl.id,
        code=tbl.code,
        floor_id=tbl.floor_id,
        floor_name=tbl.floor.name if tbl.floor else "",
        shape=tbl.shape,
        seats=tbl.seats,
        min_party=tbl.min_party,
        max_party=tbl.max_party,
        section=tbl.section,
        status=tbl.status,
        guests=tbl.guests,
        server_id=tbl.server_id,
        server_initials=tbl.server.initials if tbl.server else None,
        reserved_for=tbl.reserved_for,
        seated_at=tbl.seated_at,
        active_order_id=active_order.id if active_order else None,
        active_check_total=active_order.total if active_order else None,
    )


def get_active_orders_by_table(db: Session) -> dict[int, Order]:
    orders = (
        db.query(Order)
        .filter(Order.table_id.isnot(None), Order.status.notin_(["paid", "void"]))
        .order_by(Order.opened_at.desc())
        .all()
    )
    mapping: dict[int, Order] = {}
    for o in orders:
        if o.table_id not in mapping:
            mapping[o.table_id] = o
    return mapping


def serialize_floor(floor: Floor, active_orders: dict[int, Order]) -> FloorOut:
    tables = [serialize_table(t, active_orders) for t in sorted(floor.tables, key=lambda x: x.id)]
    return FloorOut(
        id=floor.id,
        slug=floor.slug,
        name=floor.name,
        description=floor.description,
        landmarks=json.loads(floor.landmarks_json or "[]"),
        sort_order=floor.sort_order,
        active=floor.active,
        table_count=len(tables),
        total_seats=sum(t.seats for t in tables),
        tables=tables,
    )


@router.get("", response_model=list[FloorOut])
def list_floors(db: Session = Depends(get_db)):
    floors = db.query(Floor).order_by(Floor.sort_order, Floor.id).all()
    active_orders = get_active_orders_by_table(db)
    return [serialize_floor(f, active_orders) for f in floors]


@router.post("", response_model=FloorOut, status_code=201)
async def create_floor(payload: FloorCreate, db: Session = Depends(get_db)):
    base_slug = slugify(payload.name)
    slug = base_slug
    counter = 2
    while db.query(Floor).filter(Floor.slug == slug).first():
        slug = f"{base_slug}-{counter}"
        counter += 1

    max_order = db.query(Floor).count()
    floor = Floor(
        slug=slug,
        name=payload.name.strip(),
        description=payload.description.strip(),
        landmarks_json=json.dumps(payload.landmarks),
        sort_order=max_order + 1,
    )
    db.add(floor)
    db.add(ActivityLog(user_name="Manager", action=f"Created floor {floor.name}", target="Floor Builder"))
    db.commit()
    db.refresh(floor)
    await ws_manager.broadcast("floor_updated", {"floor_id": floor.id})
    return serialize_floor(floor, {})


@router.patch("/{floor_id}", response_model=FloorOut)
async def update_floor(floor_id: int, payload: FloorUpdate, db: Session = Depends(get_db)):
    floor = db.query(Floor).filter(Floor.id == floor_id).first()
    if not floor:
        raise HTTPException(status_code=404, detail="Floor not found")
    if payload.name is not None:
        floor.name = payload.name.strip()
    if payload.description is not None:
        floor.description = payload.description.strip()
    if payload.landmarks is not None:
        floor.landmarks_json = json.dumps(payload.landmarks)
    if payload.active is not None:
        floor.active = payload.active
    db.commit()
    db.refresh(floor)
    await ws_manager.broadcast("floor_updated", {"floor_id": floor.id})
    return serialize_floor(floor, get_active_orders_by_table(db))


@router.delete("/{floor_id}", status_code=204)
async def delete_floor(floor_id: int, db: Session = Depends(get_db)):
    floor = db.query(Floor).filter(Floor.id == floor_id).first()
    if not floor:
        raise HTTPException(status_code=404, detail="Floor not found")
    name = floor.name
    db.delete(floor)
    db.add(ActivityLog(user_name="Manager", action=f"Deleted floor {name}", target="Floor Builder"))
    db.commit()
    await ws_manager.broadcast("floor_updated", {"floor_id": floor_id, "deleted": True})


@router.post("/tables", response_model=TableOut, status_code=201)
async def create_table(payload: TableCreate, db: Session = Depends(get_db)):
    floor = db.query(Floor).filter(Floor.id == payload.floor_id).first()
    if not floor:
        raise HTTPException(status_code=404, detail="Target floor not found")
    if db.query(DiningTable).filter(DiningTable.code == payload.code.strip()).first():
        raise HTTPException(status_code=409, detail=f"Table code '{payload.code}' already exists")

    tbl = DiningTable(
        code=payload.code.strip(),
        floor_id=payload.floor_id,
        shape=payload.shape,
        seats=payload.seats,
        min_party=payload.min_party,
        max_party=max(payload.max_party, payload.seats),
        section=payload.section.strip() or "Main",
        status="available",
    )
    db.add(tbl)
    db.add(
        ActivityLog(
            user_name="Manager",
            action=f"Added Table {tbl.code} ({tbl.seats}-Top {tbl.shape}) to {floor.name}",
            target="Floor Builder",
        )
    )
    db.commit()
    db.refresh(tbl)
    await ws_manager.broadcast("table_updated", {"table_id": tbl.id})
    return serialize_table(tbl, {})


@router.patch("/tables/{table_id}", response_model=TableOut)
async def update_table(table_id: int, payload: TableUpdate, db: Session = Depends(get_db)):
    tbl = db.query(DiningTable).filter(DiningTable.id == table_id).first()
    if not tbl:
        raise HTTPException(status_code=404, detail="Table not found")

    if payload.code is not None and payload.code.strip() != tbl.code:
        if db.query(DiningTable).filter(DiningTable.code == payload.code.strip()).first():
            raise HTTPException(status_code=409, detail="Table code already exists")
        tbl.code = payload.code.strip()
    if payload.floor_id is not None:
        tbl.floor_id = payload.floor_id
    if payload.shape is not None:
        tbl.shape = payload.shape
    if payload.seats is not None:
        tbl.seats = payload.seats
    if payload.min_party is not None:
        tbl.min_party = payload.min_party
    if payload.max_party is not None:
        tbl.max_party = payload.max_party
    if payload.section is not None:
        tbl.section = payload.section
    if payload.status is not None:
        tbl.status = payload.status
        if payload.status == "occupied" and tbl.seated_at is None:
            tbl.seated_at = datetime.now(timezone.utc)
        elif payload.status in ("available", "dirty"):
            tbl.guests = 0
            tbl.seated_at = None
            tbl.reserved_for = None
    if payload.guests is not None:
        tbl.guests = payload.guests
    if payload.server_id is not None:
        tbl.server_id = payload.server_id
    if payload.reserved_for is not None:
        tbl.reserved_for = payload.reserved_for

    db.commit()
    db.refresh(tbl)
    await ws_manager.broadcast("table_updated", {"table_id": tbl.id, "status": tbl.status})
    return serialize_table(tbl, get_active_orders_by_table(db))


@router.delete("/tables/{table_id}", status_code=204)
async def delete_table(table_id: int, db: Session = Depends(get_db)):
    tbl = db.query(DiningTable).filter(DiningTable.id == table_id).first()
    if not tbl:
        raise HTTPException(status_code=404, detail="Table not found")
    code = tbl.code
    db.delete(tbl)
    db.add(ActivityLog(user_name="Manager", action=f"Removed Table {code}", target="Floor Builder"))
    db.commit()
    await ws_manager.broadcast("table_updated", {"table_id": table_id, "deleted": True})

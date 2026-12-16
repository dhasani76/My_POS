import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import ActivityLog, StaffUser
from ..schemas import StaffCreate, StaffOut, StaffUpdate
from ..security import hash_pin
from ..ws import ws_manager
from .auth import serialize_staff

router = APIRouter(prefix="/api/staff", tags=["Staff & Roles"])


def make_short_and_initials(name: str) -> tuple[str, str]:
    parts = [p for p in name.strip().split() if p]
    if len(parts) >= 2:
        short = f"{parts[0]} {parts[-1][0]}."
        initials = (parts[0][0] + parts[-1][0]).upper()
    elif parts:
        short = parts[0]
        initials = parts[0][:2].upper()
    else:
        short, initials = "Staff", "ST"
    return short, initials


@router.get("", response_model=list[StaffOut])
def list_staff(db: Session = Depends(get_db)):
    users = db.query(StaffUser).filter(StaffUser.active.is_(True)).order_by(StaffUser.id).all()
    return [serialize_staff(u) for u in users]


@router.post("", response_model=StaffOut, status_code=201)
async def create_staff(payload: StaffCreate, db: Session = Depends(get_db)):
    if db.query(StaffUser).filter(StaffUser.email == payload.email.strip().lower()).first():
        raise HTTPException(status_code=409, detail="A team member with this email already exists")

    short_name, initials = make_short_and_initials(payload.name)
    user = StaffUser(
        name=payload.name.strip(),
        short_name=short_name,
        email=payload.email.strip().lower(),
        initials=initials,
        role=payload.role,
        pin_hash=hash_pin(payload.pin),
        hourly_rate=payload.hourly_rate,
        permissions_json=json.dumps(payload.permissions),
        avatar_tone=payload.avatar_tone or "bg-amber-500/20 text-amber-200 border-amber-400/30",
        status="Off Duty",
        active=True,
    )
    db.add(user)
    db.add(ActivityLog(user_name="Manager", action=f"Added team member {user.name} ({user.role})", target="Staff & Roles"))
    db.commit()
    db.refresh(user)
    await ws_manager.broadcast("staff_updated", {"staff_id": user.id})
    return serialize_staff(user)


@router.patch("/{staff_id}", response_model=StaffOut)
async def update_staff(staff_id: int, payload: StaffUpdate, db: Session = Depends(get_db)):
    user = db.query(StaffUser).filter(StaffUser.id == staff_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Staff member not found")

    if payload.name is not None:
        user.name = payload.name.strip()
        user.short_name, user.initials = make_short_and_initials(user.name)
    if payload.email is not None:
        user.email = payload.email.strip().lower()
    if payload.role is not None:
        user.role = payload.role
    if payload.pin is not None:
        user.pin_hash = hash_pin(payload.pin)
    if payload.hourly_rate is not None:
        user.hourly_rate = payload.hourly_rate
    if payload.permissions is not None:
        user.permissions_json = json.dumps(payload.permissions)
    if payload.status is not None:
        user.status = payload.status
    if payload.active is not None:
        user.active = payload.active

    db.add(ActivityLog(user_name="Manager", action=f"Updated staff profile for {user.name}", target="Staff & Roles"))
    db.commit()
    db.refresh(user)
    await ws_manager.broadcast("staff_updated", {"staff_id": user.id})
    return serialize_staff(user)


@router.delete("/{staff_id}", status_code=204)
async def deactivate_staff(staff_id: int, db: Session = Depends(get_db)):
    user = db.query(StaffUser).filter(StaffUser.id == staff_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Staff member not found")
    user.active = False
    user.status = "Off Duty"
    db.add(ActivityLog(user_name="Manager", action=f"Deactivated staff member {user.name}", target="Staff & Roles"))
    db.commit()
    await ws_manager.broadcast("staff_updated", {"staff_id": staff_id, "deleted": True})

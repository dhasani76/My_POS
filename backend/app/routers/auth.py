import json
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import ShiftLog, StaffUser
from ..schemas import PinLoginRequest, ShiftActionRequest, StaffOut
from ..security import verify_pin
from ..ws import ws_manager

router = APIRouter(prefix="/api/auth", tags=["Auth & Timeclock"])


def serialize_staff(user: StaffUser) -> StaffOut:
    return StaffOut(
        id=user.id,
        name=user.name,
        short_name=user.short_name,
        email=user.email,
        initials=user.initials,
        role=user.role,
        hourly_rate=user.hourly_rate,
        permissions=json.loads(user.permissions_json or "[]"),
        avatar_tone=user.avatar_tone,
        status=user.status,
        active=user.active,
    )


@router.get("/roster", response_model=list[StaffOut])
def get_lock_screen_roster(db: Session = Depends(get_db)):
    users = db.query(StaffUser).filter(StaffUser.active.is_(True)).order_by(StaffUser.id).all()
    return [serialize_staff(u) for u in users]


@router.post("/pin-login", response_model=StaffOut)
async def pin_login(payload: PinLoginRequest, db: Session = Depends(get_db)):
    if payload.staff_id is not None:
        user = (
            db.query(StaffUser)
            .filter(StaffUser.id == payload.staff_id, StaffUser.active.is_(True))
            .first()
        )
        if not user or not verify_pin(payload.pin, user.pin_hash):
            raise HTTPException(status_code=401, detail="Invalid PIN for selected staff member")
        return serialize_staff(user)

    # Match PIN against any active staff member
    users = db.query(StaffUser).filter(StaffUser.active.is_(True)).all()
    for user in users:
        if verify_pin(payload.pin, user.pin_hash):
            return serialize_staff(user)
    raise HTTPException(status_code=401, detail="Invalid staff PIN")


@router.post("/timeclock")
async def shift_timeclock(payload: ShiftActionRequest, db: Session = Depends(get_db)):
    user = db.query(StaffUser).filter(StaffUser.id == payload.staff_id, StaffUser.active.is_(True)).first()
    if not user:
        raise HTTPException(status_code=404, detail="Staff member not found")

    now = datetime.now(timezone.utc)
    open_shift = (
        db.query(ShiftLog)
        .filter(ShiftLog.staff_id == user.id, ShiftLog.status.in_(["open", "on_break"]))
        .order_by(ShiftLog.clock_in.desc())
        .first()
    )

    if payload.action == "clock_in":
        if open_shift:
            return {"status": "already_clocked_in", "shift_id": open_shift.id, "staff": serialize_staff(user)}
        shift = ShiftLog(staff_id=user.id, clock_in=now, status="open")
        user.status = "On Shift"
        db.add(shift)
        db.commit()
        db.refresh(shift)
        await ws_manager.broadcast("staff_updated", {"staff_id": user.id, "status": user.status})
        return {"status": "clocked_in", "shift_id": shift.id, "staff": serialize_staff(user)}

    if payload.action == "clock_out":
        if not open_shift:
            raise HTTPException(status_code=400, detail="No active shift found to clock out")
        open_shift.clock_out = now
        open_shift.break_minutes += max(0, payload.break_minutes)
        open_shift.status = "closed"
        user.status = "Off Duty"
        db.commit()
        await ws_manager.broadcast("staff_updated", {"staff_id": user.id, "status": user.status})
        return {"status": "clocked_out", "shift_id": open_shift.id, "staff": serialize_staff(user)}

    if payload.action == "start_break":
        if not open_shift:
            raise HTTPException(status_code=400, detail="Staff member must be clocked in to start a break")
        open_shift.status = "on_break"
        user.status = "On Break"
        db.commit()
        await ws_manager.broadcast("staff_updated", {"staff_id": user.id, "status": user.status})
        return {"status": "on_break", "shift_id": open_shift.id, "staff": serialize_staff(user)}

    if payload.action == "end_break":
        if not open_shift:
            raise HTTPException(status_code=400, detail="No open shift found")
        open_shift.break_minutes += max(15, payload.break_minutes)
        open_shift.status = "open"
        user.status = "On Shift"
        db.commit()
        await ws_manager.broadcast("staff_updated", {"staff_id": user.id, "status": user.status})
        return {"status": "on_shift", "shift_id": open_shift.id, "staff": serialize_staff(user)}

    raise HTTPException(status_code=400, detail="Unsupported timeclock action")

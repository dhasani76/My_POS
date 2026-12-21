import json
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import ActivityLog, PairedDevice, RestaurantSettings
from ..schemas import SettingsOut, SettingsUpdate

router = APIRouter(prefix="/api/settings", tags=["Settings & Devices"])


def serialize_settings(s: RestaurantSettings) -> SettingsOut:
    return SettingsOut(
        name=s.name,
        tagline=s.tagline,
        address=s.address,
        tax_rate=s.tax_rate,
        tip_presets=json.loads(s.tip_presets_json or "[15, 18, 20, 25]"),
        category_sort_mode=s.category_sort_mode or "custom",
        receipt_footer=s.receipt_footer,
    )


@router.get("", response_model=SettingsOut)
def get_settings(db: Session = Depends(get_db)):
    s = db.query(RestaurantSettings).first()
    if not s:
        s = RestaurantSettings(id=1)
        db.add(s)
        db.commit()
        db.refresh(s)
    return serialize_settings(s)


@router.patch("", response_model=SettingsOut)
def update_settings(payload: SettingsUpdate, db: Session = Depends(get_db)):
    s = db.query(RestaurantSettings).first()
    if not s:
        s = RestaurantSettings(id=1)
        db.add(s)

    if payload.name is not None:
        s.name = payload.name.strip()
    if payload.tagline is not None:
        s.tagline = payload.tagline.strip()
    if payload.address is not None:
        s.address = payload.address.strip()
    if payload.tax_rate is not None:
        s.tax_rate = payload.tax_rate
    if payload.tip_presets is not None:
        s.tip_presets_json = json.dumps(payload.tip_presets)
    if payload.category_sort_mode is not None:
        if payload.category_sort_mode in ("custom", "alphabetical"):
            s.category_sort_mode = payload.category_sort_mode
    if payload.receipt_footer is not None:
        s.receipt_footer = payload.receipt_footer.strip()

    db.add(ActivityLog(user_name="Manager", action="Updated restaurant settings", target="Settings"))
    db.commit()
    db.refresh(s)
    return serialize_settings(s)


@router.get("/devices")
def list_paired_devices(db: Session = Depends(get_db)):
    devices = db.query(PairedDevice).order_by(PairedDevice.id).all()
    return [
        {
            "id": d.id,
            "name": d.name,
            "device_type": d.device_type,
            "status": d.status,
            "app_version": d.app_version,
            "last_seen": d.last_seen.isoformat() if d.last_seen else None,
        }
        for d in devices
    ]


@router.get("/activity")
def list_recent_activity(limit: int = 15, db: Session = Depends(get_db)):
    logs = db.query(ActivityLog).order_by(ActivityLog.created_at.desc()).limit(limit).all()
    return [
        {
            "id": log.id,
            "user_name": log.user_name,
            "action": log.action,
            "target": log.target,
            "created_at": log.created_at.isoformat() if log.created_at else None,
        }
        for log in logs
    ]

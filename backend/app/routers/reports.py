from collections import defaultdict
from datetime import date, datetime, time, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Order, ShiftLog, StaffUser

router = APIRouter(prefix="/api/reports", tags=["Reports & Analytics"])

GROUP_META = {
    "mains": {"name": "Mains & Wood-Fired", "color": "#D95D39"},
    "appetizers": {"name": "Appetizers & Starters", "color": "#D97706"},
    "drinks": {"name": "Drinks & Wine Bar", "color": "#1C1917"},
    "desserts": {"name": "Desserts", "color": "#16A34A"},
}


def ensure_utc(dt: datetime) -> datetime:
    return dt.replace(tzinfo=timezone.utc) if dt.tzinfo is None else dt


def resolve_date_window(
    period: str,
    start_date: date | None,
    end_date: date | None,
) -> tuple[datetime, datetime, str]:
    now = datetime.now(timezone.utc)
    today = now.date()

    if period == "daily":
        start = datetime.combine(today, time.min, tzinfo=timezone.utc)
        end = datetime.combine(today, time.max, tzinfo=timezone.utc)
        label = f"Daily Report • {today.strftime('%a, %b %d, %Y')}"
        return start, end, label

    if period == "weekly":
        start_d = today - timedelta(days=6)
        start = datetime.combine(start_d, time.min, tzinfo=timezone.utc)
        end = datetime.combine(today, time.max, tzinfo=timezone.utc)
        label = f"Weekly Report • {start_d.strftime('%b %d')} – {today.strftime('%b %d, %Y')}"
        return start, end, label

    if period == "monthly":
        start_d = today.replace(day=1)
        start = datetime.combine(start_d, time.min, tzinfo=timezone.utc)
        end = datetime.combine(today, time.max, tzinfo=timezone.utc)
        label = f"Monthly Report • {today.strftime('%B %Y')} (MTD)"
        return start, end, label

    if period == "annual":
        start_d = today.replace(month=1, day=1)
        start = datetime.combine(start_d, time.min, tzinfo=timezone.utc)
        end = datetime.combine(today, time.max, tzinfo=timezone.utc)
        label = f"Annual Report • Fiscal Year {today.year}"
        return start, end, label

    if period == "custom":
        if not start_date or not end_date:
            raise HTTPException(
                status_code=400,
                detail="start_date and end_date (YYYY-MM-DD) are required for custom period",
            )
        if start_date > end_date:
            raise HTTPException(status_code=400, detail="start_date must be on or before end_date")
        start = datetime.combine(start_date, time.min, tzinfo=timezone.utc)
        end = datetime.combine(end_date, time.max, tzinfo=timezone.utc)
        label = f"Custom Range • {start_date.isoformat()} to {end_date.isoformat()}"
        return start, end, label

    raise HTTPException(status_code=400, detail="period must be daily, weekly, monthly, annual, or custom")


@router.get("/sales")
def get_sales_report(
    period: str = Query(default="daily"),
    start_date: date | None = Query(default=None),
    end_date: date | None = Query(default=None),
    db: Session = Depends(get_db),
):
    start_dt, end_dt, label = resolve_date_window(period, start_date, end_date)

    paid_orders = (
        db.query(Order)
        .filter(
            Order.status == "paid",
            Order.closed_at.isnot(None),
            Order.closed_at >= start_dt,
            Order.closed_at <= end_dt,
        )
        .all()
    )

    gross_sales = round(sum(o.subtotal for o in paid_orders), 2)
    discounts = round(sum(o.discount_amount for o in paid_orders), 2)
    net_sales = round(max(0.0, gross_sales - discounts), 2)
    tax_collected = round(sum(o.tax for o in paid_orders), 2)
    tips_total = round(sum(o.tip for o in paid_orders), 2)
    orders_count = len(paid_orders)
    avg_check = round(gross_sales / orders_count, 2) if orders_count else 0.0

    # Item group breakdown (Appetizers %, Mains %, Drinks %, Desserts %)
    group_rev: dict[str, float] = defaultdict(float)
    group_qty: dict[str, int] = defaultdict(int)
    top_items_map: dict[str, dict] = {}
    channel_counts: dict[str, int] = defaultdict(int)
    tender_totals: dict[str, float] = defaultdict(float)
    trend_buckets: dict[str, float] = defaultdict(float)

    for o in paid_orders:
        channel_counts[o.channel] += 1
        tender_totals[o.payment_method or "card"] += o.total

        closed = ensure_utc(o.closed_at)
        if period == "daily":
            bucket = closed.strftime("%I%p").lstrip("0").lower()
        elif period == "weekly":
            bucket = closed.strftime("%a")
        elif period == "annual":
            bucket = closed.strftime("%b")
        else:
            bucket = closed.strftime("%b %d")
        trend_buckets[bucket] += o.subtotal

        for item in o.items:
            if item.status == "void":
                continue
            line_rev = (item.unit_price + item.extra_price) * item.qty
            rg = item.report_group if item.report_group in GROUP_META else "mains"
            group_rev[rg] += line_rev
            group_qty[rg] += item.qty

            if item.name not in top_items_map:
                top_items_map[item.name] = {"name": item.name, "qty_sold": 0, "revenue": 0.0}
            top_items_map[item.name]["qty_sold"] += item.qty
            top_items_map[item.name]["revenue"] += line_rev

    total_group_rev = sum(group_rev.values())
    item_groups = []
    for key in ["mains", "appetizers", "drinks", "desserts"]:
        rev = round(group_rev[key], 2)
        pct = round((rev / total_group_rev) * 100, 1) if total_group_rev > 0 else 0.0
        item_groups.append(
            {
                "id": key,
                "name": GROUP_META[key]["name"],
                "color": GROUP_META[key]["color"],
                "qty_sold": group_qty[key],
                "revenue": rev,
                "pct": pct,
            }
        )

    max_trend = max(trend_buckets.values(), default=0.0)
    trend = [
        {
            "label": k,
            "value": round(v, 2),
            "pct": round((v / max_trend) * 100) if max_trend > 0 else 0,
        }
        for k, v in trend_buckets.items()
    ]

    top_items = sorted(top_items_map.values(), key=lambda x: x["revenue"], reverse=True)[:5]
    for ti in top_items:
        ti["revenue"] = round(ti["revenue"], 2)

    channels = {
        ch: round((cnt / orders_count) * 100, 1) if orders_count else 0.0
        for ch, cnt in channel_counts.items()
    }
    tenders = {k: round(v, 2) for k, v in tender_totals.items()}

    return {
        "period": period,
        "label": label,
        "start_date": start_dt.date().isoformat(),
        "end_date": end_dt.date().isoformat(),
        "gross_sales": gross_sales,
        "net_sales": net_sales,
        "tax_collected": tax_collected,
        "tips_total": tips_total,
        "orders_count": orders_count,
        "avg_check": avg_check,
        "item_groups": item_groups,
        "trend": trend,
        "top_items": top_items,
        "channels": channels,
        "tenders": tenders,
    }


@router.get("/employees")
def get_employee_hours_report(
    period: str = Query(default="weekly"),
    start_date: date | None = Query(default=None),
    end_date: date | None = Query(default=None),
    role: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    start_dt, end_dt, label = resolve_date_window(period, start_date, end_date)
    now = datetime.now(timezone.utc)

    staff_q = db.query(StaffUser).filter(StaffUser.active.is_(True))
    if role and role != "All":
        staff_q = staff_q.filter(StaffUser.role == role)
    staff_list = staff_q.order_by(StaffUser.id).all()

    rows = []
    grand_total_hours = 0.0
    grand_regular_hours = 0.0
    grand_overtime_hours = 0.0
    grand_labor_cost = 0.0

    for user in staff_list:
        shifts = (
            db.query(ShiftLog)
            .filter(
                ShiftLog.staff_id == user.id,
                ShiftLog.clock_in >= start_dt,
                ShiftLog.clock_in <= end_dt,
            )
            .order_by(ShiftLog.clock_in.desc())
            .all()
        )

        reg_hrs = 0.0
        ot_hrs = 0.0
        shift_details = []

        for s in shifts:
            cin = ensure_utc(s.clock_in)
            cout = ensure_utc(s.clock_out) if s.clock_out else now
            gross_minutes = max(0.0, (cout - cin).total_seconds() / 60.0)
            net_hours = round(max(0.0, (gross_minutes - s.break_minutes) / 60.0), 2)

            shift_reg = min(8.0, net_hours)
            shift_ot = max(0.0, net_hours - 8.0)
            reg_hrs += shift_reg
            ot_hrs += shift_ot

            shift_details.append(
                {
                    "id": s.id,
                    "date": cin.strftime("%a, %b %d"),
                    "clock_in": cin.strftime("%I:%M %p").lstrip("0"),
                    "clock_out": cout.strftime("%I:%M %p").lstrip("0") if s.clock_out else "Active",
                    "break_minutes": s.break_minutes,
                    "net_hours": net_hours,
                    "status": s.status,
                }
            )

        reg_hrs = round(reg_hrs, 2)
        ot_hrs = round(ot_hrs, 2)
        tot_hrs = round(reg_hrs + ot_hrs, 2)
        est_pay = round(reg_hrs * user.hourly_rate + ot_hrs * user.hourly_rate * 1.5, 2)

        grand_regular_hours += reg_hrs
        grand_overtime_hours += ot_hrs
        grand_total_hours += tot_hrs
        grand_labor_cost += est_pay

        rows.append(
            {
                "staff_id": user.id,
                "name": user.name,
                "initials": user.initials,
                "role": user.role,
                "avatar_tone": user.avatar_tone,
                "hourly_rate": user.hourly_rate,
                "shifts_count": len(shifts),
                "regular_hours": reg_hrs,
                "overtime_hours": ot_hrs,
                "total_hours": tot_hrs,
                "estimated_pay": est_pay,
                "shifts_log": shift_details,
            }
        )

    return {
        "period": period,
        "label": label,
        "start_date": start_dt.date().isoformat(),
        "end_date": end_dt.date().isoformat(),
        "summary": {
            "total_hours": round(grand_total_hours, 2),
            "regular_hours": round(grand_regular_hours, 2),
            "overtime_hours": round(grand_overtime_hours, 2),
            "estimated_labor_cost": round(grand_labor_cost, 2),
            "employees_count": len(rows),
        },
        "employees": rows,
    }

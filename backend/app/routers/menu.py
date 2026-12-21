import json
import re
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import ActivityLog, MenuCategory, MenuItem, ModifierGroup, RestaurantSettings
from ..schemas import (
    CategoryCreate,
    CategoryOut,
    CategoryReorderRequest,
    CategoryUpdate,
    MenuItemCreate,
    MenuItemOut,
    MenuItemUpdate,
    ModifierGroupCreate,
    ModifierGroupOut,
    ModifierGroupUpdate,
    ModifierOption,
)
from ..ws import ws_manager

router = APIRouter(prefix="/api/menu", tags=["Menu & Modifiers"])


def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-") or "category"


def get_category_sort_mode(db: Session) -> str:
    sett = db.query(RestaurantSettings).first()
    return (sett.category_sort_mode if sett and sett.category_sort_mode else "custom")


def sort_category_list(cats: list[MenuCategory], mode: str) -> list[MenuCategory]:
    if mode == "alphabetical":
        return sorted(cats, key=lambda c: (c.name.lower(), c.id))
    return sorted(cats, key=lambda c: (c.sort_order, c.id))


def serialize_category_tree(cat: MenuCategory, mode: str) -> CategoryOut:
    ordered_subs = sort_category_list(list(cat.subcategories or []), mode)
    sub_outs = [serialize_category_tree(sub, mode) for sub in ordered_subs]
    direct_count = len(cat.items or [])
    total_count = direct_count + sum(s.item_count for s in sub_outs)
    return CategoryOut(
        id=cat.id,
        slug=cat.slug,
        name=cat.name,
        report_group=cat.report_group,
        default_course=cat.default_course if cat.default_course is not None else 2,
        parent_id=cat.parent_id,
        parent_name=cat.parent.name if cat.parent else None,
        sort_order=cat.sort_order,
        item_count=total_count,
        direct_item_count=direct_count,
        subcategories=sub_outs,
    )


def serialize_item(mi: MenuItem) -> MenuItemOut:
    cat = mi.category
    parent = cat.parent if cat else None
    return MenuItemOut(
        id=mi.id,
        sku=mi.sku,
        name=mi.name,
        subtitle=mi.subtitle,
        category_id=mi.category_id,
        category_slug=cat.slug if cat else "",
        category_name=cat.name if cat else "",
        parent_category_id=parent.id if parent else None,
        parent_category_slug=parent.slug if parent else None,
        default_course=cat.default_course if (cat and cat.default_course is not None) else 2,
        report_group=cat.report_group if cat else "mains",
        price=mi.price,
        cost=mi.cost,
        prep_time=mi.prep_time,
        station=mi.station,
        tags=json.loads(mi.tags_json or "[]"),
        accent=mi.accent,
        badge_color=mi.badge_color,
        code=mi.code,
        in_stock=mi.in_stock,
        stock_note=mi.stock_note,
        popular=mi.popular,
        modifier_group_ids=[mg.id for mg in mi.modifier_groups],
    )


def serialize_modifier_group(mg: ModifierGroup) -> ModifierGroupOut:
    raw = json.loads(mg.options_json or "[]")
    opts = [ModifierOption(**o) for o in raw]
    return ModifierGroupOut(
        id=mg.id,
        name=mg.name,
        rule=mg.rule,
        required=mg.required,
        multi_select=mg.multi_select,
        options=opts,
        linked_items_count=len(mg.items),
    )


@router.get("/categories", response_model=list[CategoryOut])
def list_categories(include_flat: bool = False, db: Session = Depends(get_db)):
    mode = get_category_sort_mode(db)
    all_cats = db.query(MenuCategory).all()
    if include_flat:
        ordered = sort_category_list(all_cats, mode)
        return [serialize_category_tree(c, mode) for c in ordered]

    top_level = [c for c in all_cats if c.parent_id is None]
    ordered_top = sort_category_list(top_level, mode)
    return [serialize_category_tree(c, mode) for c in ordered_top]


@router.post("/categories", response_model=CategoryOut, status_code=201)
async def create_category(payload: CategoryCreate, db: Session = Depends(get_db)):
    parent = None
    if payload.parent_id is not None:
        parent = db.query(MenuCategory).filter(MenuCategory.id == payload.parent_id).first()
        if not parent:
            raise HTTPException(status_code=404, detail="Parent category not found")
        if parent.parent_id is not None:
            raise HTTPException(
                status_code=400,
                detail="Subcategories can only be nested one level under a top-level category",
            )

    base = slugify(payload.name)
    slug = base
    n = 2
    while db.query(MenuCategory).filter(MenuCategory.slug == slug).first():
        slug = f"{base}-{n}"
        n += 1

    siblings_count = (
        db.query(MenuCategory)
        .filter(MenuCategory.parent_id == payload.parent_id)
        .count()
    )
    report_group = payload.report_group or (parent.report_group if parent else "mains")
    group_default_course = {"drinks": 0, "appetizers": 1, "mains": 2, "desserts": 3}.get(report_group, 2)
    default_course = (
        payload.default_course
        if payload.default_course is not None
        else (parent.default_course if parent else group_default_course)
    )

    cat = MenuCategory(
        slug=slug,
        name=payload.name.strip(),
        report_group=report_group,
        default_course=default_course,
        parent_id=payload.parent_id,
        sort_order=siblings_count + 1,
    )
    db.add(cat)
    log_msg = (
        f"Added subcategory {cat.name} under {parent.name}"
        if parent
        else f"Added category {cat.name}"
    )
    db.add(ActivityLog(user_name="Manager", action=log_msg, target="Categories"))
    db.commit()
    db.refresh(cat)
    await ws_manager.broadcast("menu_updated", {"category_id": cat.id})
    return serialize_category_tree(cat, get_category_sort_mode(db))


@router.patch("/categories/{category_id}", response_model=CategoryOut)
async def update_category(
    category_id: int, payload: CategoryUpdate, db: Session = Depends(get_db)
):
    cat = db.query(MenuCategory).filter(MenuCategory.id == category_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")

    if payload.name is not None:
        cat.name = payload.name.strip()
    if payload.report_group is not None:
        cat.report_group = payload.report_group
    if payload.default_course is not None:
        cat.default_course = payload.default_course
    if payload.sort_order is not None:
        cat.sort_order = payload.sort_order

    if payload.clear_parent:
        cat.parent_id = None
    elif payload.parent_id is not None:
        if payload.parent_id == cat.id:
            raise HTTPException(status_code=400, detail="Category cannot be its own parent")
        if cat.subcategories:
            raise HTTPException(
                status_code=400,
                detail="Cannot turn a category with subcategories into a subcategory",
            )
        parent = db.query(MenuCategory).filter(MenuCategory.id == payload.parent_id).first()
        if not parent:
            raise HTTPException(status_code=404, detail="Parent category not found")
        if parent.parent_id is not None:
            raise HTTPException(status_code=400, detail="Only one level of subcategories is supported")
        cat.parent_id = parent.id

    db.add(ActivityLog(user_name="Manager", action=f"Updated category {cat.name}", target="Categories"))
    db.commit()
    db.refresh(cat)
    await ws_manager.broadcast("menu_updated", {"category_id": cat.id})
    return serialize_category_tree(cat, get_category_sort_mode(db))


@router.delete("/categories/{category_id}", status_code=204)
async def delete_category(category_id: int, db: Session = Depends(get_db)):
    cat = db.query(MenuCategory).filter(MenuCategory.id == category_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    name = cat.name
    db.delete(cat)
    db.add(ActivityLog(user_name="Manager", action=f"Deleted category {name}", target="Categories"))
    db.commit()
    await ws_manager.broadcast("menu_updated", {"category_id": category_id, "deleted": True})


@router.post("/categories/reorder", response_model=list[CategoryOut])
async def reorder_categories(payload: CategoryReorderRequest, db: Session = Depends(get_db)):
    sett = db.query(RestaurantSettings).first()
    if sett and payload.sort_mode in ("custom", "alphabetical"):
        sett.category_sort_mode = payload.sort_mode

    if payload.ordered_ids:
        cats = (
            db.query(MenuCategory)
            .filter(MenuCategory.id.in_(payload.ordered_ids))
            .all()
        )
        cat_by_id = {c.id: c for c in cats}
        for idx, cid in enumerate(payload.ordered_ids, start=1):
            c = cat_by_id.get(cid)
            if c:
                c.sort_order = idx
        if sett and payload.sort_mode is None:
            sett.category_sort_mode = "custom"

    db.add(
        ActivityLog(
            user_name="Manager",
            action=f"Updated POS category order ({sett.category_sort_mode if sett else 'custom'})",
            target="Categories",
        )
    )
    db.commit()
    await ws_manager.broadcast("menu_updated", {"reordered": True})
    return list_categories(include_flat=False, db=db)


@router.get("/items", response_model=list[MenuItemOut])
def list_menu_items(category_slug: str | None = None, db: Session = Depends(get_db)):
    query = db.query(MenuItem)
    if category_slug and category_slug not in ("all", "popular"):
        target_cat = db.query(MenuCategory).filter(MenuCategory.slug == category_slug).first()
        if target_cat:
            sub_ids = [s.id for s in target_cat.subcategories]
            query = query.filter(MenuItem.category_id.in_([target_cat.id, *sub_ids]))
        else:
            return []
    elif category_slug == "popular":
        query = query.filter(MenuItem.popular.is_(True))
    items = query.order_by(MenuItem.id).all()
    return [serialize_item(mi) for mi in items]


@router.post("/items", response_model=MenuItemOut, status_code=201)
async def create_menu_item(payload: MenuItemCreate, db: Session = Depends(get_db)):
    cat = db.query(MenuCategory).filter(MenuCategory.id == payload.category_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    if db.query(MenuItem).filter(MenuItem.sku == payload.sku.strip()).first():
        raise HTTPException(status_code=409, detail=f"SKU '{payload.sku}' already exists")

    words = payload.name.strip().split()
    auto_code = (words[0][0] + (words[1][0] if len(words) > 1 else words[0][1:2])).upper()

    mi = MenuItem(
        sku=payload.sku.strip(),
        name=payload.name.strip(),
        subtitle=payload.subtitle.strip(),
        category_id=payload.category_id,
        price=payload.price,
        cost=payload.cost,
        prep_time=payload.prep_time,
        station=payload.station,
        tags_json=json.dumps(payload.tags),
        accent=payload.accent,
        badge_color=payload.badge_color,
        code=(payload.code or auto_code)[:4].upper(),
        in_stock=payload.in_stock,
        stock_note=payload.stock_note,
        popular=payload.popular,
    )
    if payload.modifier_group_ids:
        mi.modifier_groups = (
            db.query(ModifierGroup).filter(ModifierGroup.id.in_(payload.modifier_group_ids)).all()
        )
    db.add(mi)
    db.add(ActivityLog(user_name="Manager", action=f"Added menu item {mi.name} (${mi.price:.2f})", target="Menu Editor"))
    db.commit()
    db.refresh(mi)
    await ws_manager.broadcast("menu_updated", {"menu_item_id": mi.id})
    return serialize_item(mi)


@router.patch("/items/{item_id}", response_model=MenuItemOut)
async def update_menu_item(item_id: int, payload: MenuItemUpdate, db: Session = Depends(get_db)):
    mi = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not mi:
        raise HTTPException(status_code=404, detail="Menu item not found")

    if payload.sku is not None and payload.sku.strip() != mi.sku:
        if db.query(MenuItem).filter(MenuItem.sku == payload.sku.strip()).first():
            raise HTTPException(status_code=409, detail="SKU already exists")
        mi.sku = payload.sku.strip()
    if payload.name is not None:
        mi.name = payload.name.strip()
    if payload.subtitle is not None:
        mi.subtitle = payload.subtitle.strip()
    if payload.category_id is not None:
        mi.category_id = payload.category_id
    if payload.price is not None:
        mi.price = payload.price
    if payload.cost is not None:
        mi.cost = payload.cost
    if payload.prep_time is not None:
        mi.prep_time = payload.prep_time
    if payload.station is not None:
        mi.station = payload.station
    if payload.tags is not None:
        mi.tags_json = json.dumps(payload.tags)
    if payload.in_stock is not None:
        mi.in_stock = payload.in_stock
    if payload.stock_note is not None:
        mi.stock_note = payload.stock_note or None
    if payload.popular is not None:
        mi.popular = payload.popular
    if payload.modifier_group_ids is not None:
        mi.modifier_groups = (
            db.query(ModifierGroup).filter(ModifierGroup.id.in_(payload.modifier_group_ids)).all()
        )

    db.add(ActivityLog(user_name="Manager", action=f"Updated menu item {mi.name}", target="Menu Editor"))
    db.commit()
    db.refresh(mi)
    await ws_manager.broadcast("menu_updated", {"menu_item_id": mi.id})
    return serialize_item(mi)


@router.delete("/items/{item_id}", status_code=204)
async def delete_menu_item(item_id: int, db: Session = Depends(get_db)):
    mi = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not mi:
        raise HTTPException(status_code=404, detail="Menu item not found")
    name = mi.name
    db.delete(mi)
    db.add(ActivityLog(user_name="Manager", action=f"Deleted menu item {name}", target="Menu Editor"))
    db.commit()
    await ws_manager.broadcast("menu_updated", {"menu_item_id": item_id, "deleted": True})


@router.get("/modifiers", response_model=list[ModifierGroupOut])
def list_modifier_groups(db: Session = Depends(get_db)):
    groups = db.query(ModifierGroup).order_by(ModifierGroup.id).all()
    return [serialize_modifier_group(g) for g in groups]


@router.post("/modifiers", response_model=ModifierGroupOut, status_code=201)
async def create_modifier_group(payload: ModifierGroupCreate, db: Session = Depends(get_db)):
    mg = ModifierGroup(
        name=payload.name.strip(),
        rule=payload.rule,
        required=payload.required,
        multi_select=payload.multi_select,
        options_json=json.dumps([o.model_dump() for o in payload.options]),
    )
    db.add(mg)
    db.commit()
    db.refresh(mg)
    await ws_manager.broadcast("menu_updated", {"modifier_group_id": mg.id})
    return serialize_modifier_group(mg)


@router.patch("/modifiers/{group_id}", response_model=ModifierGroupOut)
async def update_modifier_group(group_id: int, payload: ModifierGroupUpdate, db: Session = Depends(get_db)):
    mg = db.query(ModifierGroup).filter(ModifierGroup.id == group_id).first()
    if not mg:
        raise HTTPException(status_code=404, detail="Modifier group not found")
    if payload.name is not None:
        mg.name = payload.name.strip()
    if payload.rule is not None:
        mg.rule = payload.rule
    if payload.required is not None:
        mg.required = payload.required
    if payload.multi_select is not None:
        mg.multi_select = payload.multi_select
    if payload.options is not None:
        mg.options_json = json.dumps([o.model_dump() for o in payload.options])
    db.commit()
    db.refresh(mg)
    await ws_manager.broadcast("menu_updated", {"modifier_group_id": mg.id})
    return serialize_modifier_group(mg)

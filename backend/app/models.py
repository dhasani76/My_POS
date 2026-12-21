from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Table,
    Text,
)
from sqlalchemy.orm import relationship
from .database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


menu_item_modifier_groups = Table(
    "menu_item_modifier_groups",
    Base.metadata,
    Column("menu_item_id", Integer, ForeignKey("menu_items.id", ondelete="CASCADE"), primary_key=True),
    Column("modifier_group_id", Integer, ForeignKey("modifier_groups.id", ondelete="CASCADE"), primary_key=True),
)


class RestaurantSettings(Base):
    __tablename__ = "restaurant_settings"

    id = Column(Integer, primary_key=True, default=1)
    name = Column(String(120), nullable=False, default="Cibo e Vino")
    tagline = Column(String(120), nullable=False, default="Cucina & Enoteca")
    address = Column(String(255), nullable=False, default="214 Mercer Street, New York, NY 10012")
    tax_rate = Column(Float, nullable=False, default=0.0825)
    tip_presets_json = Column(Text, nullable=False, default='[15, 18, 20, 25]')
    category_sort_mode = Column(String(32), nullable=False, default="custom")  # custom | alphabetical
    receipt_footer = Column(
        String(255),
        nullable=False,
        default="Grazie mille! Follow us @ciboevino • Wine club memberships available.",
    )


class Floor(Base):
    __tablename__ = "floors"

    id = Column(Integer, primary_key=True, autoincrement=True)
    slug = Column(String(64), unique=True, nullable=False, index=True)
    name = Column(String(100), nullable=False)
    description = Column(String(255), nullable=False, default="")
    landmarks_json = Column(Text, nullable=False, default="[]")
    sort_order = Column(Integer, nullable=False, default=0)
    active = Column(Boolean, nullable=False, default=True)

    tables = relationship("DiningTable", back_populates="floor", cascade="all, delete-orphan")


class StaffUser(Base):
    __tablename__ = "staff_users"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(120), nullable=False)
    short_name = Column(String(60), nullable=False)
    email = Column(String(160), unique=True, nullable=False)
    initials = Column(String(8), nullable=False)
    role = Column(String(60), nullable=False, default="Server")
    pin_hash = Column(String(255), nullable=False)
    hourly_rate = Column(Float, nullable=False, default=18.0)
    permissions_json = Column(Text, nullable=False, default="[]")
    avatar_tone = Column(
        String(160),
        nullable=False,
        default="bg-amber-500/20 text-amber-200 border-amber-400/30",
    )
    status = Column(String(40), nullable=False, default="Off Duty")
    active = Column(Boolean, nullable=False, default=True)

    shifts = relationship("ShiftLog", back_populates="staff", cascade="all, delete-orphan")


class DiningTable(Base):
    __tablename__ = "dining_tables"

    id = Column(Integer, primary_key=True, autoincrement=True)
    code = Column(String(32), unique=True, nullable=False, index=True)
    floor_id = Column(Integer, ForeignKey("floors.id", ondelete="CASCADE"), nullable=False)
    shape = Column(String(32), nullable=False, default="square")  # round | square | rect | booth
    seats = Column(Integer, nullable=False, default=4)
    min_party = Column(Integer, nullable=False, default=1)
    max_party = Column(Integer, nullable=False, default=4)
    section = Column(String(64), nullable=False, default="Main")
    status = Column(String(32), nullable=False, default="available")  # available|occupied|bill-requested|reserved|dirty
    guests = Column(Integer, nullable=False, default=0)
    server_id = Column(Integer, ForeignKey("staff_users.id", ondelete="SET NULL"), nullable=True)
    reserved_for = Column(String(120), nullable=True)
    seated_at = Column(DateTime(timezone=True), nullable=True)

    floor = relationship("Floor", back_populates="tables")
    server = relationship("StaffUser")


class MenuCategory(Base):
    __tablename__ = "menu_categories"

    id = Column(Integer, primary_key=True, autoincrement=True)
    slug = Column(String(64), unique=True, nullable=False, index=True)
    name = Column(String(100), nullable=False)
    report_group = Column(String(32), nullable=False, default="mains")  # appetizers | mains | drinks | desserts
    default_course = Column(Integer, nullable=False, default=2)  # 0=Drinks, 1=1st Course, 2=2nd Course, 3=3rd Course, 4=4th Course
    parent_id = Column(Integer, ForeignKey("menu_categories.id", ondelete="CASCADE"), nullable=True, index=True)
    sort_order = Column(Integer, nullable=False, default=0)

    parent = relationship("MenuCategory", remote_side=[id], back_populates="subcategories")
    subcategories = relationship("MenuCategory", back_populates="parent", cascade="all, delete-orphan")
    items = relationship("MenuItem", back_populates="category", cascade="all, delete-orphan")


class ModifierGroup(Base):
    __tablename__ = "modifier_groups"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(120), nullable=False)
    rule = Column(String(80), nullable=False, default="Optional • Multi-select")
    required = Column(Boolean, nullable=False, default=False)
    multi_select = Column(Boolean, nullable=False, default=True)
    options_json = Column(Text, nullable=False, default="[]")  # [{label, price}]

    items = relationship(
        "MenuItem",
        secondary=menu_item_modifier_groups,
        back_populates="modifier_groups",
    )


class MenuItem(Base):
    __tablename__ = "menu_items"

    id = Column(Integer, primary_key=True, autoincrement=True)
    sku = Column(String(40), unique=True, nullable=False, index=True)
    name = Column(String(140), nullable=False)
    subtitle = Column(String(255), nullable=False, default="")
    category_id = Column(Integer, ForeignKey("menu_categories.id", ondelete="CASCADE"), nullable=False)
    price = Column(Float, nullable=False)
    cost = Column(Float, nullable=False, default=0.0)
    prep_time = Column(String(20), nullable=False, default="10m")
    station = Column(String(60), nullable=False, default="Hot Line")
    tags_json = Column(Text, nullable=False, default="[]")
    accent = Column(String(80), nullable=False, default="from-amber-50 to-orange-100/80")
    badge_color = Column(String(40), nullable=False, default="bg-[#D95D39]")
    code = Column(String(6), nullable=False, default="CV")
    in_stock = Column(Boolean, nullable=False, default=True)
    stock_note = Column(String(40), nullable=True)  # e.g. "3 left"
    popular = Column(Boolean, nullable=False, default=False)

    category = relationship("MenuCategory", back_populates="items")
    modifier_groups = relationship(
        "ModifierGroup",
        secondary=menu_item_modifier_groups,
        back_populates="items",
    )


class ShiftLog(Base):
    __tablename__ = "shift_logs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    staff_id = Column(Integer, ForeignKey("staff_users.id", ondelete="CASCADE"), nullable=False, index=True)
    clock_in = Column(DateTime(timezone=True), nullable=False, default=utcnow)
    clock_out = Column(DateTime(timezone=True), nullable=True)
    break_minutes = Column(Integer, nullable=False, default=0)
    status = Column(String(24), nullable=False, default="open")  # open | on_break | closed

    staff = relationship("StaffUser", back_populates="shifts")


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, autoincrement=True)
    order_number = Column(String(24), unique=True, nullable=False, index=True)
    channel = Column(String(32), nullable=False, default="Dine-In")  # Dine-In | Takeout | Delivery
    table_id = Column(Integer, ForeignKey("dining_tables.id", ondelete="SET NULL"), nullable=True)
    destination_label = Column(String(120), nullable=False, default="Counter")
    customer_name = Column(String(120), nullable=False, default="Walk-In")
    guests = Column(Integer, nullable=False, default=1)
    server_id = Column(Integer, ForeignKey("staff_users.id", ondelete="SET NULL"), nullable=True)
    status = Column(String(32), nullable=False, default="open")  # open|preparing|ready|served|check_printed|paid|void
    rush = Column(Boolean, nullable=False, default=False)
    discount_amount = Column(Float, nullable=False, default=0.0)
    subtotal = Column(Float, nullable=False, default=0.0)
    tax = Column(Float, nullable=False, default=0.0)
    tip = Column(Float, nullable=False, default=0.0)
    total = Column(Float, nullable=False, default=0.0)
    payment_method = Column(String(40), nullable=True)  # card | cash | mobile | gift
    opened_at = Column(DateTime(timezone=True), nullable=False, default=utcnow, index=True)
    closed_at = Column(DateTime(timezone=True), nullable=True, index=True)

    table = relationship("DiningTable")
    server = relationship("StaffUser")
    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")


class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True, autoincrement=True)
    order_id = Column(Integer, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False, index=True)
    menu_item_id = Column(Integer, ForeignKey("menu_items.id", ondelete="SET NULL"), nullable=True)
    name = Column(String(140), nullable=False)
    course = Column(String(60), nullable=False, default="2nd Course")
    course_order = Column(Integer, nullable=False, default=2)
    report_group = Column(String(32), nullable=False, default="mains")  # appetizers|mains|drinks|desserts
    station = Column(String(60), nullable=False, default="Hot Line")
    qty = Column(Integer, nullable=False, default=1)
    unit_price = Column(Float, nullable=False, default=0.0)
    extra_price = Column(Float, nullable=False, default=0.0)
    modifiers_json = Column(Text, nullable=False, default="[]")
    note = Column(String(255), nullable=True)
    status = Column(String(24), nullable=False, default="new")  # new | sent | done | void
    fired_at = Column(DateTime(timezone=True), nullable=True)
    completed_at = Column(DateTime(timezone=True), nullable=True)

    order = relationship("Order", back_populates="items")


class PairedDevice(Base):
    __tablename__ = "paired_devices"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(120), nullable=False)
    device_type = Column(String(120), nullable=False)
    status = Column(String(32), nullable=False, default="Online")
    app_version = Column(String(32), nullable=False, default="v0.1.0")
    last_seen = Column(DateTime(timezone=True), nullable=False, default=utcnow)


class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_name = Column(String(120), nullable=False)
    action = Column(String(255), nullable=False)
    target = Column(String(80), nullable=False)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)

from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


# ---------- Auth & Staff ----------
class PinLoginRequest(BaseModel):
    pin: str = Field(..., min_length=4, max_length=8)
    staff_id: Optional[int] = None


class StaffOut(BaseModel):
    id: int
    name: str
    short_name: str
    email: str
    initials: str
    role: str
    hourly_rate: float
    permissions: list[str]
    avatar_tone: str
    status: str
    active: bool


class StaffCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: str = Field(..., min_length=3, max_length=160)
    role: str = "Server"
    pin: str = Field(..., min_length=4, max_length=8)
    hourly_rate: float = Field(default=18.0, ge=0)
    permissions: list[str] = Field(default_factory=lambda: ["POS Orders", "Split Checks"])
    avatar_tone: Optional[str] = None


class StaffUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    role: Optional[str] = None
    pin: Optional[str] = Field(default=None, min_length=4, max_length=8)
    hourly_rate: Optional[float] = Field(default=None, ge=0)
    permissions: Optional[list[str]] = None
    status: Optional[str] = None
    active: Optional[bool] = None


class ShiftActionRequest(BaseModel):
    staff_id: int
    action: str  # clock_in | clock_out | start_break | end_break
    break_minutes: int = 0


# ---------- Floors & Tables ----------
class TableOut(BaseModel):
    id: int
    code: str
    floor_id: int
    floor_name: str
    shape: str
    seats: int
    min_party: int
    max_party: int
    section: str
    status: str
    guests: int
    server_id: Optional[int] = None
    server_initials: Optional[str] = None
    reserved_for: Optional[str] = None
    seated_at: Optional[datetime] = None
    active_order_id: Optional[int] = None
    active_check_total: Optional[float] = None


class FloorOut(BaseModel):
    id: int
    slug: str
    name: str
    description: str
    landmarks: list[str]
    sort_order: int
    active: bool
    table_count: int
    total_seats: int
    tables: list[TableOut] = []


class FloorCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    description: str = ""
    landmarks: list[str] = Field(default_factory=list)


class FloorUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    landmarks: Optional[list[str]] = None
    active: Optional[bool] = None


class TableCreate(BaseModel):
    code: str = Field(..., min_length=1, max_length=32)
    floor_id: int
    shape: str = "square"
    seats: int = Field(default=4, ge=1, le=24)
    min_party: int = Field(default=1, ge=1)
    max_party: int = Field(default=4, ge=1)
    section: str = "Main"


class TableUpdate(BaseModel):
    code: Optional[str] = None
    floor_id: Optional[int] = None
    shape: Optional[str] = None
    seats: Optional[int] = Field(default=None, ge=1, le=24)
    min_party: Optional[int] = Field(default=None, ge=1)
    max_party: Optional[int] = Field(default=None, ge=1)
    section: Optional[str] = None
    status: Optional[str] = None
    guests: Optional[int] = Field(default=None, ge=0)
    server_id: Optional[int] = None
    reserved_for: Optional[str] = None


# ---------- Menu & Modifiers ----------
class ModifierOption(BaseModel):
    label: str
    price: float = 0.0


class ModifierGroupOut(BaseModel):
    id: int
    name: str
    rule: str
    required: bool
    multi_select: bool
    options: list[ModifierOption]
    linked_items_count: int = 0


class ModifierGroupCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    rule: str = "Optional • Multi-select"
    required: bool = False
    multi_select: bool = True
    options: list[ModifierOption] = Field(default_factory=list)


class ModifierGroupUpdate(BaseModel):
    name: Optional[str] = None
    rule: Optional[str] = None
    required: Optional[bool] = None
    multi_select: Optional[bool] = None
    options: Optional[list[ModifierOption]] = None


class CategoryOut(BaseModel):
    id: int
    slug: str
    name: str
    report_group: str
    default_course: int = 2
    parent_id: Optional[int] = None
    parent_name: Optional[str] = None
    sort_order: int
    item_count: int = 0
    direct_item_count: int = 0
    subcategories: list["CategoryOut"] = []


CategoryOut.model_rebuild()


class CategoryCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    report_group: Optional[str] = None  # appetizers | mains | drinks | desserts
    default_course: Optional[int] = Field(default=None, ge=0, le=4)
    parent_id: Optional[int] = None


class CategoryUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    report_group: Optional[str] = None
    default_course: Optional[int] = Field(default=None, ge=0, le=4)
    parent_id: Optional[int] = None
    clear_parent: bool = False
    sort_order: Optional[int] = None


class CategoryReorderRequest(BaseModel):
    sort_mode: Optional[str] = None  # custom | alphabetical
    parent_id: Optional[int] = None  # null for top-level categories, or parent category id for subcategories
    ordered_ids: list[int] = Field(default_factory=list)


class MenuItemOut(BaseModel):
    id: int
    sku: str
    name: str
    subtitle: str
    category_id: int
    category_slug: str
    category_name: str
    parent_category_id: Optional[int] = None
    parent_category_slug: Optional[str] = None
    default_course: int = 2
    report_group: str
    price: float
    cost: float
    prep_time: str
    station: str
    tags: list[str]
    accent: str
    badge_color: str
    code: str
    in_stock: bool
    stock_note: Optional[str] = None
    popular: bool
    modifier_group_ids: list[int] = []


class MenuItemCreate(BaseModel):
    sku: str = Field(..., min_length=2, max_length=40)
    name: str = Field(..., min_length=2, max_length=140)
    subtitle: str = ""
    category_id: int
    price: float = Field(..., ge=0)
    cost: float = Field(default=0.0, ge=0)
    prep_time: str = "10m"
    station: str = "Hot Line"
    tags: list[str] = Field(default_factory=list)
    accent: str = "from-amber-50 to-orange-100/80"
    badge_color: str = "bg-[#D95D39]"
    code: Optional[str] = None
    in_stock: bool = True
    stock_note: Optional[str] = None
    popular: bool = False
    modifier_group_ids: list[int] = Field(default_factory=list)


class MenuItemUpdate(BaseModel):
    sku: Optional[str] = None
    name: Optional[str] = None
    subtitle: Optional[str] = None
    category_id: Optional[int] = None
    price: Optional[float] = Field(default=None, ge=0)
    cost: Optional[float] = Field(default=None, ge=0)
    prep_time: Optional[str] = None
    station: Optional[str] = None
    tags: Optional[list[str]] = None
    in_stock: Optional[bool] = None
    stock_note: Optional[str] = None
    popular: Optional[bool] = None
    modifier_group_ids: Optional[list[int]] = None


# ---------- Orders & KDS ----------
class OrderItemCreate(BaseModel):
    menu_item_id: int
    qty: int = Field(default=1, ge=1)
    modifiers: list[str] = Field(default_factory=list)
    extra_price: float = Field(default=0.0, ge=0)
    note: Optional[str] = None
    course: Optional[str] = None
    course_order: Optional[int] = Field(default=None, ge=0, le=4)


class OrderItemUpdate(BaseModel):
    qty: Optional[int] = Field(default=None, ge=1)
    note: Optional[str] = None
    status: Optional[str] = None
    course_order: Optional[int] = Field(default=None, ge=0, le=4)


class OrderItemOut(BaseModel):
    id: int
    menu_item_id: Optional[int]
    name: str
    course: str
    course_order: int = 2
    report_group: str
    station: str
    qty: int
    unit_price: float
    extra_price: float
    modifiers: list[str]
    note: Optional[str]
    status: str
    fired_at: Optional[datetime] = None


class OrderCreate(BaseModel):
    channel: str = "Dine-In"  # Dine-In | Takeout | Delivery
    table_id: Optional[int] = None
    destination_label: Optional[str] = None
    customer_name: str = "Walk-In"
    guests: int = Field(default=2, ge=1)
    server_id: Optional[int] = None
    rush: bool = False


class OrderOut(BaseModel):
    id: int
    order_number: str
    channel: str
    table_id: Optional[int]
    destination_label: str
    customer_name: str
    guests: int
    server_id: Optional[int]
    server_name: Optional[str] = None
    status: str
    rush: bool
    discount_amount: float
    subtotal: float
    tax: float
    tip: float
    total: float
    payment_method: Optional[str]
    opened_at: datetime
    closed_at: Optional[datetime]
    items: list[OrderItemOut] = []


class OrderDiscountRequest(BaseModel):
    discount_amount: float = Field(..., ge=0)


class OrderCheckoutRequest(BaseModel):
    payment_method: str = "card"  # card | cash | mobile | gift
    tip: float = Field(default=0.0, ge=0)
    discount_amount: Optional[float] = Field(default=None, ge=0)


# ---------- Settings & Devices ----------
class SettingsOut(BaseModel):
    name: str
    tagline: str
    address: str
    tax_rate: float
    tip_presets: list[int]
    category_sort_mode: str = "custom"
    receipt_footer: str


class SettingsUpdate(BaseModel):
    name: Optional[str] = None
    tagline: Optional[str] = None
    address: Optional[str] = None
    tax_rate: Optional[float] = Field(default=None, ge=0, le=0.5)
    tip_presets: Optional[list[int]] = None
    category_sort_mode: Optional[str] = None
    receipt_footer: Optional[str] = None

import json
from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
from .models import (
    ActivityLog,
    DiningTable,
    Floor,
    MenuCategory,
    MenuItem,
    ModifierGroup,
    Order,
    OrderItem,
    PairedDevice,
    RestaurantSettings,
    ShiftLog,
    StaffUser,
)
from .security import hash_pin


def seed_database(db: Session) -> None:
    """Populate initial Cibo e Vino data if the database is empty (idempotent)."""
    if db.query(RestaurantSettings).first() is not None:
        return

    now = datetime.now(timezone.utc)

    # 1. Restaurant Settings
    settings = RestaurantSettings(
        id=1,
        name="Cibo e Vino",
        tagline="Cucina & Enoteca",
        address="214 Mercer Street, New York, NY 10012",
        tax_rate=0.0825,
        tip_presets_json=json.dumps([15, 18, 20, 25]),
        receipt_footer="Grazie mille! Follow us @ciboevino • Wine club memberships available.",
    )
    db.add(settings)

    # 2. Staff Users (PINs: 1111..6666 for local dev)
    staff_specs = [
        ("Sofia Rossi", "Sofia R.", "sofia@ciboevino.com", "SR", "Manager", "1111", 34.0, ["Back Office", "Voids & Comps", "Discounts", "Closeout"], "bg-emerald-500/20 text-emerald-200 border-emerald-400/30", "On Shift"),
        ("Elena Moretti", "Elena M.", "elena@ciboevino.com", "EM", "Lead Server", "2222", 18.5, ["POS Orders", "Split Checks", "Discounts (<=15%)"], "bg-amber-500/20 text-amber-200 border-amber-400/30", "On Shift"),
        ("Marco Conti", "Marco C.", "marco@ciboevino.com", "MC", "Bartender", "3333", 21.0, ["POS Orders", "Bar Tabs", "Cash Drawer"], "bg-rose-500/20 text-rose-200 border-rose-400/30", "On Shift"),
        ("Luca Bianchi", "Luca B.", "luca@ciboevino.com", "LB", "Server", "4444", 16.5, ["POS Orders", "Split Checks"], "bg-indigo-500/20 text-indigo-200 border-indigo-400/30", "On Shift"),
        ("Matteo Ferrari", "Matteo F.", "matteo@ciboevino.com", "MF", "Kitchen / KDS", "5555", 28.0, ["KDS Bump", "86 Menu Items"], "bg-stone-500/20 text-stone-200 border-stone-400/30", "On Shift"),
        ("Giulia Romano", "Giulia R.", "giulia@ciboevino.com", "GR", "Server", "6666", 16.5, ["POS Orders", "Split Checks"], "bg-purple-500/20 text-purple-200 border-purple-400/30", "Off Duty"),
    ]
    staff_map: dict[str, StaffUser] = {}
    for name, short_name, email, initials, role, pin, rate, perms, tone, status in staff_specs:
        user = StaffUser(
            name=name,
            short_name=short_name,
            email=email,
            initials=initials,
            role=role,
            pin_hash=hash_pin(pin),
            hourly_rate=rate,
            permissions_json=json.dumps(perms),
            avatar_tone=tone,
            status=status,
            active=True,
        )
        db.add(user)
        staff_map[initials] = user
    db.flush()

    # 3. Shift Logs (past 14 days + active shifts today for realistic Employee Hours Reports)
    for day_offset in range(1, 15):
        shift_day = now - timedelta(days=day_offset)
        for initials, hrs in [("SR", 8.5), ("EM", 7.5), ("MC", 8.5), ("LB", 6.5), ("MF", 9.0), ("GR", 6.0)]:
            if initials in ("LB", "GR") and day_offset % 2 == 0:
                continue
            cin = shift_day.replace(hour=15, minute=0, second=0, microsecond=0)
            cout = cin + timedelta(hours=hrs, minutes=30)
            db.add(
                ShiftLog(
                    staff_id=staff_map[initials].id,
                    clock_in=cin,
                    clock_out=cout,
                    break_minutes=30,
                    status="closed",
                )
            )
    # Active shifts today
    for initials, hours_ago in [("SR", 4.0), ("EM", 3.0), ("MC", 3.5), ("LB", 2.5), ("MF", 5.0)]:
        db.add(
            ShiftLog(
                staff_id=staff_map[initials].id,
                clock_in=now - timedelta(hours=hours_ago),
                clock_out=None,
                break_minutes=0,
                status="open",
            )
        )

    # 4. Floors & Tables
    floor_main = Floor(
        slug="main",
        name="Main Dining",
        description="Interior dining room & window booths",
        landmarks_json=json.dumps(["Entrance", "Wood Oven Pass", "Wine Wall"]),
        sort_order=1,
    )
    floor_patio = Floor(
        slug="patio",
        name="Patio Terrace",
        description="Covered outdoor courtyard seating",
        landmarks_json=json.dumps(["Courtyard Arch", "Heater Line", "Garden Wall"]),
        sort_order=2,
    )
    floor_bar = Floor(
        slug="bar",
        name="Bar & Lounge",
        description="High-top bar seats & velvet lounge booths",
        landmarks_json=json.dumps(["Main Bar Counter", "Cellar Display"]),
        sort_order=3,
    )
    db.add_all([floor_main, floor_patio, floor_bar])
    db.flush()

    table_specs = [
        # Main Dining
        ("T-01", floor_main.id, "round", 2, 1, 2, "Window", "occupied", 2, "EM", None, 28),
        ("T-02", floor_main.id, "round", 2, 1, 2, "Window", "available", 0, None, None, None),
        ("T-03", floor_main.id, "square", 4, 2, 4, "Center", "bill-requested", 4, "LB", None, 72),
        ("T-04", floor_main.id, "square", 4, 2, 4, "Center", "occupied", 3, "EM", None, 34),
        ("T-05", floor_main.id, "rect", 6, 4, 6, "Wine Wall", "occupied", 6, "LB", None, 46),
        ("T-06", floor_main.id, "booth", 4, 2, 5, "Banquette", "reserved", 0, "EM", "K. Patel (4) • 7:45 PM", None),
        ("T-07", floor_main.id, "booth", 4, 2, 5, "Banquette", "dirty", 0, "LB", None, None),
        ("T-08", floor_main.id, "rect", 8, 5, 8, "Chef Table", "occupied", 7, "EM", None, 52),
        ("T-09", floor_main.id, "round", 2, 1, 2, "Entry", "available", 0, None, None, None),
        ("T-10", floor_main.id, "square", 4, 2, 4, "Entry", "available", 0, None, None, None),
        # Patio
        ("P-01", floor_patio.id, "round", 4, 2, 4, "Terrace North", "occupied", 4, "LB", None, 19),
        ("P-02", floor_patio.id, "round", 4, 2, 4, "Terrace North", "available", 0, None, None, None),
        ("P-03", floor_patio.id, "rect", 6, 4, 6, "Pergola", "bill-requested", 5, "LB", None, 64),
        ("P-04", floor_patio.id, "round", 2, 1, 2, "Garden", "occupied", 2, "LB", None, 12),
        ("P-05", floor_patio.id, "square", 4, 2, 4, "Garden", "reserved", 0, "LB", "M. Alvarez (4) • 8:00 PM", None),
        ("P-06", floor_patio.id, "round", 2, 1, 2, "Garden", "available", 0, None, None, None),
        # Bar
        ("Bar 1-2", floor_bar.id, "round", 2, 1, 2, "Bar Rail", "occupied", 2, "MC", None, 25),
        ("Bar 3-4", floor_bar.id, "round", 2, 1, 2, "Bar Rail", "occupied", 1, "MC", None, 14),
        ("Bar 5-6", floor_bar.id, "round", 2, 1, 2, "Bar Rail", "available", 0, None, None, None),
        ("Lounge A", floor_bar.id, "booth", 6, 3, 6, "Lounge", "occupied", 4, "MC", None, 41),
        ("Lounge B", floor_bar.id, "booth", 6, 3, 6, "Lounge", "reserved", 0, "MC", "VIP Booth (5) • 8:15 PM", None),
    ]
    table_map: dict[str, DiningTable] = {}
    for code, fid, shape, seats, min_p, max_p, sec, status, guests, srv, res, mins in table_specs:
        tbl = DiningTable(
            code=code,
            floor_id=fid,
            shape=shape,
            seats=seats,
            min_party=min_p,
            max_party=max_p,
            section=sec,
            status=status,
            guests=guests,
            server_id=staff_map[srv].id if srv else None,
            reserved_for=res,
            seated_at=(now - timedelta(minutes=mins)) if mins else None,
        )
        db.add(tbl)
        table_map[code] = tbl
    db.flush()

    # 5. Menu Categories (slug, name, report_group, default_course, sort_order)
    cat_specs = [
        ("starters", "Starters", "appetizers", 1, 1),
        ("mains", "Mains", "mains", 2, 2),
        ("pizza", "Wood-Fired", "mains", 2, 3),
        ("drinks", "Drinks & Bar", "drinks", 0, 4),
        ("desserts", "Desserts", "desserts", 3, 5),
    ]
    cat_map: dict[str, MenuCategory] = {}
    for slug, name, rgroup, dcourse, order in cat_specs:
        c = MenuCategory(
            slug=slug,
            name=name,
            report_group=rgroup,
            default_course=dcourse,
            sort_order=order,
        )
        db.add(c)
        cat_map[slug] = c
    db.flush()

    # 6. Modifier Groups
    mg_temp = ModifierGroup(
        name="Steak Temperature",
        rule="Required • Pick 1",
        required=True,
        multi_select=False,
        options_json=json.dumps([
            {"label": "Rare", "price": 0.0},
            {"label": "Medium Rare", "price": 0.0},
            {"label": "Medium", "price": 0.0},
            {"label": "Medium Well", "price": 0.0},
            {"label": "Well Done", "price": 0.0},
        ]),
    )
    mg_pizza = ModifierGroup(
        name="Wood-Fired Crust & Toppings",
        rule="Optional • Multi-select",
        required=False,
        multi_select=True,
        options_json=json.dumps([
            {"label": "Well-done crust", "price": 0.0},
            {"label": "Add hot honey", "price": 1.5},
            {"label": "Fresh burrata", "price": 4.5},
            {"label": "Gluten-Free Dough", "price": 3.0},
        ]),
    )
    mg_mains = ModifierGroup(
        name="Steak & Main Upgrades",
        rule="Optional • Multi-select",
        required=False,
        multi_select=True,
        options_json=json.dumps([
            {"label": "Extra truffle butter", "price": 3.5},
            {"label": "Charred broccolini side", "price": 6.0},
            {"label": "Extra grilled sourdough", "price": 2.0},
            {"label": "Sauce on the side", "price": 0.0},
        ]),
    )
    mg_bar = ModifierGroup(
        name="Cocktail & Wine Prep",
        rule="Optional • Multi-select",
        required=False,
        multi_select=True,
        options_json=json.dumps([
            {"label": "Large ice cube", "price": 0.0},
            {"label": "Orange twist", "price": 0.0},
            {"label": "Neat", "price": 0.0},
        ]),
    )
    db.add_all([mg_temp, mg_pizza, mg_mains, mg_bar])
    db.flush()

    # 7. Menu Items
    item_specs = [
        ("STR-101", "Burrata & Heirloom Tomato", "Basil oil, aged balsamic, grilled sourdough", "starters", 16.5, 4.4, "6m", "Garde Manger", ["V"], "from-amber-50 to-orange-100/80", "bg-amber-600", "BR", True, None, True, [mg_mains]),
        ("STR-104", "Crispy Calamari Fritti", "Calabrian chili aioli, charred lemon", "starters", 17.0, 5.1, "8m", "Hot Line", ["Spicy"], "from-rose-50 to-orange-100/70", "bg-rose-600", "CF", True, None, False, []),
        ("STR-108", "Truffle Parmesan Fries", "Fresh rosemary, white truffle oil, aioli", "starters", 11.5, 2.8, "5m", "Hot Line", ["V", "GF"], "from-yellow-50 to-amber-100/70", "bg-amber-700", "TF", True, None, True, []),
        ("STR-112", "Charred Octopus", "Fingerling potato, smoked paprika, olives", "starters", 21.0, 7.2, "10m", "Grill & Oven", ["GF"], "from-stone-100 to-orange-100/60", "bg-stone-700", "CO", True, "3 left", False, []),
        ("MNS-201", "Hearth Ribeye 12oz", "Herb compound butter, roasted shallots, jus", "mains", 44.0, 16.5, "16m", "Grill & Oven", ["GF"], "from-orange-50 to-red-100/70", "bg-red-700", "RB", True, None, True, [mg_temp, mg_mains]),
        ("MNS-205", "Pan-Seared Atlantic Salmon", "Saffron risotto, baby fennel, citrus glaze", "mains", 31.0, 10.2, "14m", "Hot Line", ["GF"], "from-emerald-50 to-teal-100/70", "bg-teal-700", "AS", True, None, True, [mg_mains]),
        ("MNS-209", "Wild Mushroom Tagliatelle", "Chanterelle, thyme, 24-month Parmigiano", "mains", 25.5, 6.8, "12m", "Hot Line", ["V"], "from-amber-50 to-stone-200/70", "bg-amber-800", "MT", True, None, False, [mg_mains]),
        ("MNS-214", "Brick-Pressed Half Chicken", "Salsa verde, charred broccolini, pan jus", "mains", 28.0, 8.1, "18m", "Grill & Oven", ["GF"], "from-orange-50 to-amber-100/80", "bg-orange-700", "BC", False, None, False, [mg_mains]),
        ("PZA-301", "Margherita D.O.P.", "San Marzano, fior di latte, sweet basil", "pizza", 19.0, 3.9, "9m", "Wood Oven", ["V"], "from-red-50 to-orange-100/70", "bg-[#D95D39]", "MG", True, None, True, [mg_pizza]),
        ("PZA-304", "Diavola & Hot Honey", "Soppressata, chili oil, pickled Fresno, honey", "pizza", 22.5, 5.4, "9m", "Wood Oven", ["Spicy"], "from-rose-50 to-amber-100/80", "bg-red-600", "DH", True, None, True, [mg_pizza]),
        ("PZA-307", "White Truffle & Ricotta", "Whipped ricotta, roasted garlic, arugula", "pizza", 23.0, 5.8, "9m", "Wood Oven", ["V"], "from-stone-100 to-amber-50", "bg-stone-600", "TR", True, "2 left", False, [mg_pizza]),
        ("DRK-401", "Smoked Negroni", "Small-batch gin, Campari, oak-smoked vermouth", "drinks", 15.0, 3.1, "3m", "Bar", [], "from-orange-100/80 to-rose-100/70", "bg-rose-700", "SN", True, None, False, [mg_bar]),
        ("DRK-405", "Yuzu Ginger Spritz", "Zero-proof yuzu, fresh ginger, sparkling tonic", "drinks", 9.5, 1.9, "2m", "Bar", ["V", "GF"], "from-lime-50 to-emerald-100/70", "bg-emerald-700", "YZ", True, None, False, [mg_bar]),
        ("DRK-409", "Chianti Classico (Glass)", "Tuscany 2021 • 6oz pour, cherry & spice", "drinks", 14.0, 3.6, "2m", "Bar", ["V", "GF"], "from-purple-50 to-rose-100/70", "bg-purple-800", "CC", True, None, False, [mg_bar]),
        ("DST-501", "Classic Espresso Tiramisu", "Mascarpone cream, dark cocoa, ladyfingers", "desserts", 12.0, 2.6, "4m", "Pastry", ["V"], "from-amber-100/70 to-stone-200/70", "bg-amber-900", "TM", True, None, False, []),
        ("DST-504", "Burnt Basque Cheesecake", "Macerated berries, vanilla bean chantilly", "desserts", 13.0, 2.9, "4m", "Pastry", ["V", "GF"], "from-yellow-50 to-orange-100/60", "bg-orange-600", "BC", True, None, False, []),
    ]
    item_map: dict[str, MenuItem] = {}
    for sku, name, sub, cslug, price, cost, prep, station, tags, accent, bcol, code, stock, snote, pop, mgs in item_specs:
        mi = MenuItem(
            sku=sku,
            name=name,
            subtitle=sub,
            category_id=cat_map[cslug].id,
            price=price,
            cost=cost,
            prep_time=prep,
            station=station,
            tags_json=json.dumps(tags),
            accent=accent,
            badge_color=bcol,
            code=code,
            in_stock=stock,
            stock_note=snote,
            popular=pop,
        )
        mi.modifier_groups = mgs
        db.add(mi)
        item_map[sku] = mi
    db.flush()

    # 8. Active Orders (for Register, Orders Queue, and Kitchen Display)
    def add_order_with_items(
        order_number: str,
        channel: str,
        table_code: str | None,
        dest: str,
        customer: str,
        guests: int,
        server_initials: str | None,
        status: str,
        opened_mins_ago: int,
        lines: list[tuple[str, int, float, list[str], str | None, str, str]],
        rush: bool = False,
        paid_method: str | None = None,
        tip: float = 0.0,
        closed_dt: datetime | None = None,
    ):
        sub = sum((item_map[sku].price + extra) * qty for sku, qty, extra, *_ in lines)
        tax = round(sub * settings.tax_rate, 2)
        tot = round(sub + tax + tip, 2)
        opened = closed_dt - timedelta(minutes=45) if closed_dt else now - timedelta(minutes=opened_mins_ago)
        order = Order(
            order_number=order_number,
            channel=channel,
            table_id=table_map[table_code].id if table_code else None,
            destination_label=dest,
            customer_name=customer,
            guests=guests,
            server_id=staff_map[server_initials].id if server_initials else None,
            status=status,
            rush=rush,
            subtotal=round(sub, 2),
            tax=tax,
            tip=round(tip, 2),
            total=tot,
            payment_method=paid_method,
            opened_at=opened,
            closed_at=closed_dt,
        )
        db.add(order)
        db.flush()
        for sku, qty, extra, mods, note, course, istatus in lines:
            mi = item_map[sku]
            db.add(
                OrderItem(
                    order_id=order.id,
                    menu_item_id=mi.id,
                    name=mi.name,
                    course=course,
                    course_order=mi.category.default_course,
                    report_group=mi.category.report_group,
                    station=mi.station,
                    qty=qty,
                    unit_price=mi.price,
                    extra_price=extra,
                    modifiers_json=json.dumps(mods),
                    note=note,
                    status=istatus,
                    fired_at=opened if istatus in ("sent", "done") else None,
                    completed_at=closed_dt if istatus == "done" else None,
                )
            )

    # Live active orders
    add_order_with_items(
        "#1048", "Dine-In", "T-04", "Table 04 • Main Dining", "3 Guests", 3, "EM", "preparing", 14,
        [
            ("STR-101", 1, 2.0, ["Extra grilled sourdough (+$2.00)"], None, "Course 1 • Starters", "sent"),
            ("DRK-401", 2, 0.0, ["Large ice cube", "Orange twist"], None, "Bar • Drinks", "sent"),
            ("MNS-201", 1, 3.5, ["Medium Rare", "Extra truffle butter (+$3.50)"], "Allergy: Nut-free prep", "Course 2 • Mains", "new"),
            ("PZA-301", 1, 1.5, ["Well-done crust", "Add hot honey (+$1.50)"], None, "Course 2 • Mains", "new"),
        ],
    )
    add_order_with_items(
        "#1047", "Takeout", None, "Counter Pickup", "Marcus Chen", 1, "EM", "ready", 19,
        [
            ("PZA-304", 1, 0.0, [], None, "Mains", "done"),
            ("MNS-209", 1, 0.0, [], None, "Mains", "done"),
            ("STR-108", 1, 0.0, [], None, "Starters", "done"),
        ],
    )
    add_order_with_items(
        "#1046", "Delivery", None, "DoorDash • Courier #44", "Sophia R.", 2, "MC", "preparing", 18,
        [
            ("MNS-205", 2, 0.0, ["Sauce on the side"], None, "Mains", "sent"),
            ("STR-104", 1, 0.0, ["Extra lemon"], None, "Starters", "done"),
        ],
        rush=True,
    )
    add_order_with_items(
        "#1045", "Dine-In", "T-03", "Table 03 • Main Dining", "4 Guests", 4, "LB", "check_printed", 72,
        [
            ("MNS-201", 2, 0.0, ["Medium"], None, "Mains", "done"),
            ("STR-112", 1, 0.0, [], None, "Starters", "done"),
            ("DRK-409", 3, 0.0, [], None, "Bar", "done"),
            ("DST-504", 2, 0.0, [], None, "Desserts", "done"),
        ],
    )
    add_order_with_items(
        "#1049", "Dine-In", "P-01", "Patio 01 • Patio Terrace", "4 Guests", 4, "LB", "preparing", 6,
        [
            ("STR-101", 1, 0.0, ["No balsamic"], None, "Starters", "done"),
            ("STR-112", 1, 0.0, [], None, "Starters", "sent"),
            ("STR-108", 2, 0.0, ["Extra aioli"], None, "Starters", "sent"),
        ],
    )

    # 9. Historical Paid Orders (today + past 30 days) for live Sales Reports & Item Group Breakdown
    # Structured roughly ~50% Mains, ~20% Appetizers, ~20% Drinks, ~10% Desserts
    order_seq = 900
    for day_offset in range(0, 21):
        orders_per_day = 6 if day_offset == 0 else (4 if day_offset % 3 != 0 else 5)
        for idx in range(orders_per_day):
            order_seq += 1
            closed = (now - timedelta(days=day_offset)).replace(
                hour=max(11, min(22, 12 + idx * 2)),
                minute=(idx * 11) % 55,
                second=0,
                microsecond=0,
            )
            if closed > now:
                closed = now - timedelta(minutes=30 + idx * 15)
            channel = "Dine-In" if idx % 4 != 3 else ("Takeout" if idx % 2 == 0 else "Delivery")
            pay_method = "card" if idx % 5 != 0 else "cash"
            add_order_with_items(
                f"#{order_seq}",
                channel,
                None,
                "Main Dining" if channel == "Dine-In" else channel,
                f"Guest {order_seq}",
                2 + (idx % 3),
                "EM" if idx % 2 == 0 else "LB",
                "paid",
                0,
                [
                    ("STR-101" if idx % 2 == 0 else "STR-112", 1, 0.0, [], None, "Starters", "done"),
                    ("MNS-201" if idx % 2 == 0 else "MNS-205", 1, 0.0, [], None, "Mains", "done"),
                    ("PZA-301" if idx % 3 == 0 else "PZA-304", 1, 0.0, [], None, "Mains", "done"),
                    ("DRK-401" if idx % 2 == 0 else "DRK-409", 2, 0.0, [], None, "Bar", "done"),
                    ("DST-501" if idx % 2 == 0 else "DST-504", 1, 0.0, [], None, "Desserts", "done"),
                ],
                paid_method=pay_method,
                tip=round(18.0 + (idx * 2.5), 2),
                closed_dt=closed,
            )

    # 10. Paired Android Tablets & KDS
    db.add_all(
        [
            PairedDevice(name="POS #01 — Main Bar", device_type="Android Tablet (Galaxy Tab S9)", status="Online", app_version="v0.1.0", last_seen=now),
            PairedDevice(name="POS #02 — Main Dining", device_type="Android Tablet (Galaxy Tab S9)", status="Online", app_version="v0.1.0", last_seen=now),
            PairedDevice(name="POS #03 — Patio Station", device_type="Android Tablet (Lenovo Tab P11)", status="Online", app_version="v0.1.0", last_seen=now),
            PairedDevice(name="KDS #01 — Cucina Pass", device_type="Android 21\" Kitchen Display", status="Online", app_version="v0.1.0", last_seen=now),
        ]
    )

    # 11. Initial Activity Logs
    db.add_all(
        [
            ActivityLog(user_name="Sofia Rossi", action="Marked Brick-Pressed Half Chicken as 86'd", target="Menu Editor", created_at=now - timedelta(minutes=14)),
            ActivityLog(user_name="Sofia Rossi", action="Added Table P-06 (2-Top Round) to Patio Terrace", target="Floor Builder", created_at=now - timedelta(hours=1)),
            ActivityLog(user_name="Sofia Rossi", action="Updated Hearth Ribeye 12oz price ($42.00 -> $44.00)", target="Menu Editor", created_at=now - timedelta(days=1)),
            ActivityLog(user_name="Sofia Rossi", action="Created staff PIN & permissions for Luca Bianchi", target="Staff & Roles", created_at=now - timedelta(days=2)),
        ]
    )

    db.commit()

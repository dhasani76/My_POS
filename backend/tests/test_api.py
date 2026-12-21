import os
import tempfile
from datetime import date, timedelta

# Point tests at an isolated temporary SQLite database before importing app
_tmp_db = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
_tmp_db.close()
os.environ["DATABASE_URL"] = f"sqlite:///{_tmp_db.name.replace(chr(92), '/')}"

import pytest
from fastapi.testclient import TestClient
from app.main import app


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


def test_health_and_seeded_settings(client: TestClient):
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"

    s = client.get("/api/settings")
    assert s.status_code == 200
    data = s.json()
    assert data["name"] == "Cibo e Vino"
    assert data["tax_rate"] == pytest.approx(0.0825)


def test_pin_login_and_timeclock(client: TestClient):
    # Valid PIN for Sofia Rossi (1111)
    ok = client.post("/api/auth/pin-login", json={"pin": "1111"})
    assert ok.status_code == 200
    sofia = ok.json()
    assert sofia["name"] == "Sofia Rossi"

    # Invalid PIN
    bad = client.post("/api/auth/pin-login", json={"pin": "9999"})
    assert bad.status_code == 401

    # Giulia (6666) is seeded Off Duty -> clock in -> break -> clock out
    giulia = client.post("/api/auth/pin-login", json={"pin": "6666"}).json()
    c_in = client.post("/api/auth/timeclock", json={"staff_id": giulia["id"], "action": "clock_in"})
    assert c_in.status_code == 200
    assert c_in.json()["status"] == "clocked_in"

    brk = client.post("/api/auth/timeclock", json={"staff_id": giulia["id"], "action": "start_break"})
    assert brk.status_code == 200
    assert brk.json()["status"] == "on_break"

    c_out = client.post("/api/auth/timeclock", json={"staff_id": giulia["id"], "action": "clock_out", "break_minutes": 15})
    assert c_out.status_code == 200
    assert c_out.json()["status"] == "clocked_out"


def test_floors_and_tables_crud(client: TestClient):
    floors = client.get("/api/floors").json()
    assert len(floors) == 3

    created_floor = client.post(
        "/api/floors",
        json={"name": "Wine Cellar", "description": "Private tasting vault", "landmarks": ["Cellar Door"]},
    )
    assert created_floor.status_code == 201
    floor_id = created_floor.json()["id"]

    created_tbl = client.post(
        "/api/floors/tables",
        json={"code": "WC-01", "floor_id": floor_id, "shape": "rect", "seats": 10, "min_party": 6, "max_party": 10, "section": "Vault"},
    )
    assert created_tbl.status_code == 201
    tbl_id = created_tbl.json()["id"]

    upd = client.patch(f"/api/floors/tables/{tbl_id}", json={"seats": 12, "status": "reserved"})
    assert upd.status_code == 200
    assert upd.json()["seats"] == 12
    assert upd.json()["status"] == "reserved"

    assert client.delete(f"/api/floors/tables/{tbl_id}").status_code == 204
    assert client.delete(f"/api/floors/{floor_id}").status_code == 204


def test_menu_crud_and_86_protection(client: TestClient):
    cats = client.get("/api/menu/categories").json()
    mains_cat = next(c for c in cats if c["slug"] == "mains")

    new_item = client.post(
        "/api/menu/items",
        json={
            "sku": "MNS-999",
            "name": "Cacio e Pepe Tonnarelli",
            "subtitle": "Pecorino Romano, toasted black pepper",
            "category_id": mains_cat["id"],
            "price": 24.0,
            "cost": 5.5,
            "prep_time": "11m",
            "station": "Hot Line",
            "tags": ["V"],
            "in_stock": True,
        },
    )
    assert new_item.status_code == 201
    item_id = new_item.json()["id"]

    # Mark as 86'd
    patched = client.patch(f"/api/menu/items/{item_id}", json={"in_stock": False})
    assert patched.status_code == 200
    assert patched.json()["in_stock"] is False

    # Attempt to order 86'd item -> 400
    order = client.post("/api/orders", json={"channel": "Takeout", "customer_name": "Test Guest"}).json()
    blocked = client.post(f"/api/orders/{order['id']}/items", json={"menu_item_id": item_id, "qty": 1})
    assert blocked.status_code == 400

    assert client.delete(f"/api/menu/items/{item_id}").status_code == 204


def test_full_order_kds_checkout_lifecycle(client: TestClient):
    floors = client.get("/api/floors").json()
    avail_table = next(t for t in floors[0]["tables"] if t["status"] == "available")
    items = client.get("/api/menu/items").json()
    ribeye = next(i for i in items if i["sku"] == "MNS-201")
    burrata = next(i for i in items if i["sku"] == "STR-101")
    staff = client.get("/api/staff").json()
    elena = next(s for s in staff if s["initials"] == "EM")

    # 1. Open Dine-In Order on available table
    order = client.post(
        "/api/orders",
        json={"channel": "Dine-In", "table_id": avail_table["id"], "guests": 2, "server_id": elena["id"]},
    ).json()
    order_id = order["id"]

    # 2. Add 2 items
    client.post(f"/api/orders/{order_id}/items", json={"menu_item_id": burrata["id"], "qty": 1})
    order_after = client.post(
        f"/api/orders/{order_id}/items",
        json={"menu_item_id": ribeye["id"], "qty": 1, "modifiers": ["Medium Rare"], "extra_price": 3.5},
    ).json()
    assert order_after["subtotal"] == pytest.approx(16.5 + 44.0 + 3.5)

    # 3. Fire to Kitchen -> appears on KDS
    fired = client.post(f"/api/orders/{order_id}/fire").json()
    assert fired["status"] == "preparing"
    assert all(i["status"] == "sent" for i in fired["items"])

    kds_tickets = client.get("/api/kds/tickets").json()
    my_ticket = next(t for t in kds_tickets if t["order_id"] == order_id)
    assert len(my_ticket["items"]) == 2

    # 4. Bump ticket on KDS
    bumped = client.post(f"/api/kds/tickets/{order_id}/bump").json()
    assert bumped["status"] == "served"

    # 5. Checkout & Pay -> table transitions to dirty
    paid = client.post(
        f"/api/orders/{order_id}/checkout",
        json={"payment_method": "card", "tip": 12.0},
    ).json()
    assert paid["status"] == "paid"
    assert paid["tip"] == 12.0
    assert paid["closed_at"] is not None

    refreshed_floors = client.get("/api/floors").json()
    refreshed_tbl = next(t for t in refreshed_floors[0]["tables"] if t["id"] == avail_table["id"])
    assert refreshed_tbl["status"] == "dirty"


def test_sales_and_employee_reports(client: TestClient):
    for period in ("daily", "weekly", "monthly", "annual"):
        r = client.get(f"/api/reports/sales?period={period}")
        assert r.status_code == 200
        body = r.json()
        assert body["gross_sales"] > 0
        assert body["orders_count"] > 0
        pct_sum = sum(g["pct"] for g in body["item_groups"])
        assert 99.0 <= pct_sum <= 101.0

    today = date.today()
    start_d = (today - timedelta(days=7)).isoformat()
    custom_sales = client.get(f"/api/reports/sales?period=custom&start_date={start_d}&end_date={today.isoformat()}")
    assert custom_sales.status_code == 200
    assert custom_sales.json()["orders_count"] > 0

    emp_rep = client.get(f"/api/reports/employees?period=custom&start_date={start_d}&end_date={today.isoformat()}")
    assert emp_rep.status_code == 200
    edata = emp_rep.json()
    assert edata["summary"]["total_hours"] > 0
    assert len(edata["employees"]) >= 5
    assert any(len(e["shifts_log"]) > 0 for e in edata["employees"])


def test_websocket_ping(client: TestClient):
    with client.websocket_connect("/ws") as ws:
        ws.send_text("ping")
        msg = ws.receive_json()
        assert msg == {"event": "pong"}


def test_categories_subcategories_and_sorting(client: TestClient):
    # 1. Create parent category "Alcohol"
    alc = client.post(
        "/api/menu/categories",
        json={"name": "Alcohol", "report_group": "drinks"},
    )
    assert alc.status_code == 201
    alc_id = alc.json()["id"]

    # 2. Create subcategories under Alcohol: Vodka, Gin, Amaro
    vodka = client.post(
        "/api/menu/categories",
        json={"name": "Vodka", "parent_id": alc_id},
    )
    gin = client.post(
        "/api/menu/categories",
        json={"name": "Gin", "parent_id": alc_id},
    )
    amaro = client.post(
        "/api/menu/categories",
        json={"name": "Amaro", "parent_id": alc_id},
    )
    assert vodka.status_code == 201
    assert gin.status_code == 201
    assert amaro.status_code == 201
    assert vodka.json()["report_group"] == "drinks"

    # 3. Edit subcategory name
    renamed = client.patch(f"/api/menu/categories/{amaro.json()['id']}", json={"name": "Amari"})
    assert renamed.status_code == 200
    assert renamed.json()["name"] == "Amari"

    # 4. Reorder subcategories in custom order: Gin, Vodka, Amari
    reordered = client.post(
        "/api/menu/categories/reorder",
        json={
            "sort_mode": "custom",
            "parent_id": alc_id,
            "ordered_ids": [gin.json()["id"], vodka.json()["id"], amaro.json()["id"]],
        },
    )
    assert reordered.status_code == 200
    alc_node = next(c for c in reordered.json() if c["id"] == alc_id)
    assert [s["name"] for s in alc_node["subcategories"]] == ["Gin", "Vodka", "Amari"]

    # 5. Switch to alphabetical sort mode -> Amari, Gin, Vodka
    alpha = client.post(
        "/api/menu/categories/reorder",
        json={"sort_mode": "alphabetical"},
    )
    assert alpha.status_code == 200
    alc_alpha = next(c for c in alpha.json() if c["id"] == alc_id)
    assert [s["name"] for s in alc_alpha["subcategories"]] == ["Amari", "Gin", "Vodka"]

    # Top-level categories should also be alphabetical
    top_names = [c["name"] for c in alpha.json()]
    assert top_names == sorted(top_names, key=str.lower)

    # Restore custom mode and clean up Alcohol (cascades subcategories)
    client.post("/api/menu/categories/reorder", json={"sort_mode": "custom"})
    assert client.delete(f"/api/menu/categories/{alc_id}").status_code == 204


def test_category_course_grouping_on_open_ticket(client: TestClient):
    # Create a custom category assigned to 1st Course (e.g. Salads)
    salads = client.post(
        "/api/menu/categories",
        json={"name": "Salads", "report_group": "appetizers", "default_course": 1},
    ).json()
    assert salads["default_course"] == 1

    # Subcategory inherits 1st Course, or can override (e.g. Warm Starters -> 1st Course)
    sub = client.post(
        "/api/menu/categories",
        json={"name": "Caesar & Greens", "parent_id": salads["id"], "default_course": 1},
    ).json()
    assert sub["default_course"] == 1

    salad_item = client.post(
        "/api/menu/items",
        json={
            "sku": "SLD-101",
            "name": "Little Gem Caesar",
            "category_id": sub["id"],
            "price": 14.0,
        },
    ).json()
    assert salad_item["default_course"] == 1

    items = client.get("/api/menu/items").json()
    ribeye = next(i for i in items if i["sku"] == "MNS-201")
    tiramisu = next(i for i in items if i["sku"] == "DST-501")

    order = client.post("/api/orders", json={"channel": "Dine-In", "customer_name": "Course Test"}).json()
    # Add Dessert (3), Salad (1), and Ribeye (2) out of order
    client.post(f"/api/orders/{order['id']}/items", json={"menu_item_id": tiramisu["id"], "qty": 1})
    client.post(f"/api/orders/{order['id']}/items", json={"menu_item_id": salad_item["id"], "qty": 1})
    updated = client.post(f"/api/orders/{order['id']}/items", json={"menu_item_id": ribeye["id"], "qty": 1}).json()

    course_orders = {i["name"]: i["course_order"] for i in updated["items"]}
    assert course_orders["Little Gem Caesar"] == 1
    assert course_orders["Hearth Ribeye 12oz"] == 2
    assert course_orders["Classic Espresso Tiramisu"] == 3

    # Clean up test category (cascades subcategory & item)
    assert client.delete(f"/api/menu/categories/{salads['id']}").status_code == 204



import os
from pathlib import Path
from sqlalchemy import create_engine, text
from sqlalchemy.orm import DeclarativeBase, sessionmaker

BASE_DIR = Path(__file__).resolve().parent.parent
DEFAULT_DB_PATH = BASE_DIR / "cibo_e_vino.db"
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{DEFAULT_DB_PATH.as_posix()}")

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, connect_args=connect_args, future=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine, future=True)


class Base(DeclarativeBase):
    pass


def ensure_sqlite_migrations() -> None:
    """Idempotently add newly introduced columns to existing local SQLite databases."""
    if not DATABASE_URL.startswith("sqlite"):
        return
    with engine.begin() as conn:
        cat_cols = {row[1] for row in conn.execute(text("PRAGMA table_info(menu_categories)"))}
        if cat_cols and "parent_id" not in cat_cols:
            conn.execute(
                text(
                    "ALTER TABLE menu_categories ADD COLUMN parent_id INTEGER REFERENCES menu_categories(id) ON DELETE CASCADE"
                )
            )
        if cat_cols and "default_course" not in cat_cols:
            conn.execute(
                text(
                    "ALTER TABLE menu_categories ADD COLUMN default_course INTEGER NOT NULL DEFAULT 2"
                )
            )
            conn.execute(text("UPDATE menu_categories SET default_course = 0 WHERE report_group = 'drinks'"))
            conn.execute(text("UPDATE menu_categories SET default_course = 1 WHERE report_group = 'appetizers'"))
            conn.execute(text("UPDATE menu_categories SET default_course = 2 WHERE report_group = 'mains'"))
            conn.execute(text("UPDATE menu_categories SET default_course = 3 WHERE report_group = 'desserts'"))

        oi_cols = {row[1] for row in conn.execute(text("PRAGMA table_info(order_items)"))}
        if oi_cols and "course_order" not in oi_cols:
            conn.execute(
                text(
                    "ALTER TABLE order_items ADD COLUMN course_order INTEGER NOT NULL DEFAULT 2"
                )
            )
            conn.execute(text("UPDATE order_items SET course_order = 0 WHERE report_group = 'drinks'"))
            conn.execute(text("UPDATE order_items SET course_order = 1 WHERE report_group = 'appetizers'"))
            conn.execute(text("UPDATE order_items SET course_order = 2 WHERE report_group = 'mains'"))
            conn.execute(text("UPDATE order_items SET course_order = 3 WHERE report_group = 'desserts'"))

        sett_cols = {row[1] for row in conn.execute(text("PRAGMA table_info(restaurant_settings)"))}
        if sett_cols and "category_sort_mode" not in sett_cols:
            conn.execute(
                text(
                    "ALTER TABLE restaurant_settings ADD COLUMN category_sort_mode VARCHAR(32) NOT NULL DEFAULT 'custom'"
                )
            )


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

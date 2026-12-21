from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from .database import Base, SessionLocal, engine, ensure_sqlite_migrations
from .routers import auth, floors, kds, menu, orders, reports, settings, staff
from .seed import seed_database
from .ws import ws_manager


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    ensure_sqlite_migrations()
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="Cibo e Vino POS API",
    description="Shared FastAPI backend for the Cibo e Vino Android Tablet POS and Web Back Office.",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
        "capacitor://localhost",
        "http://localhost",
    ],
    allow_origin_regex=r"^http://(192\.168|10\.|172\.(1[6-9]|2\d|3[01]))\.\d+\.\d+:(5173|5174)$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(floors.router)
app.include_router(menu.router)
app.include_router(orders.router)
app.include_router(kds.router)
app.include_router(staff.router)
app.include_router(reports.router)
app.include_router(settings.router)


@app.get("/api/health", tags=["Health"])
def health_check():
    return {"status": "ok", "service": "cibo-e-vino-pos-api"}


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await ws_manager.connect(websocket)
    try:
        while True:
            # Keep connection alive; clients may send ping messages
            data = await websocket.receive_text()
            if data == "ping":
                await websocket.send_json({"event": "pong"})
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)

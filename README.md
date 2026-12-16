# Cibo e Vino POS (My_POS)

Restaurant Point of Sale suite for **Cibo e Vino** (*Cucina & Enoteca*).

## Architecture

- `backend/` — **Python FastAPI + SQLAlchemy + SQLite (PostgreSQL-ready) + WebSockets** on port `8000`
  - Interactive Swagger API docs at `http://localhost:8000/docs`
  - PIN auth & timeclock, Floors & Tables CRUD, Menu & Modifiers CRUD, Orders & Checkout lifecycle, Kitchen Display System (KDS), Staff & Roles, Sales Reports (Daily/Weekly/Monthly/Annual/Custom + Item Group % Breakdown), Employee Hours Reports, and real-time `/ws` sync.
- `frontend/` — **Tablet POS App** (React + Vite + Tailwind CSS, planned Capacitor Android `.apk` packaging) on port `5173`
- `backoffice/` — **Web Back Office** (React + Vite + Tailwind CSS, desktop browser manager portal) on port `5174`

## Running Locally

```bash
# 1. FastAPI Backend (http://localhost:8000/docs)
backend\.venv\Scripts\uvicorn.exe app.main:app --app-dir backend --host 0.0.0.0 --port 8000 --reload

# 2. Tablet POS UI (http://localhost:5173)
npm --prefix frontend run dev

# 3. Web Back Office UI (http://localhost:5174)
npm --prefix backoffice run dev
```

## Starter Dev Staff PINs (Seeded)
- **Sofia Rossi** (Manager): `1111`
- **Elena Moretti** (Lead Server): `2222`
- **Marco Conti** (Bartender): `3333`
- **Luca Bianchi** (Server): `4444`
- **Matteo Ferrari** (Kitchen / KDS): `5555`
- **Giulia Romano** (Server): `6666`

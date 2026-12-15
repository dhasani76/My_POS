# Cibo e Vino POS (My_POS)

Restaurant Point of Sale suite for **Cibo e Vino** (*Cucina & Enoteca*).

## Architecture

- `frontend/` — **Tablet POS App** (React + Vite + Tailwind CSS, planned Capacitor Android `.apk` packaging) on port `5173`
  - Staff/PIN lock screen, Register & live order ticket, Item Modifier & Checkout modals, Dining Room Floor Plan, Active Orders queue, Kitchen Display System (KDS), Shift Overview, Light/Dark mode.
- `backoffice/` — **Web Back Office** (React + Vite + Tailwind CSS, desktop browser manager portal) on port `5174`
  - Executive Dashboard, Floors & Tables Builder, Menu & Modifiers Editor, Staff/PINs & Permissions Manager, Settings & Connected Android Tablets, Light/Dark mode.
- `backend/` — *(Upcoming)* Python FastAPI REST API + WebSockets + SQLite/PostgreSQL database.

## Running Locally

```bash
# Tablet POS UI (http://localhost:5173)
npm --prefix frontend install
npm --prefix frontend run dev

# Web Back Office UI (http://localhost:5174)
npm --prefix backoffice install
npm --prefix backoffice run dev
```

# Cibo e Vino POS (My_POS)

Restaurant Point of Sale application for **Cibo e Vino** (*Cucina & Enoteca*). Currently built as a **frontend visual prototype** (React + Vite + Tailwind CSS) with light/dark themes, Staff/PIN lock screen, and static mock data to finalize the look and feel before connecting backend services.

## Structure

- `frontend/` — React + Vite + Tailwind CSS touchscreen-friendly POS UI
  - `src/components/PinLockScreen.jsx` — Branded Staff/PIN lock screen with on-shift roster & numeric keypad
  - `src/components/SidebarRail.jsx` — Persistent navigation rail with Cibo e Vino mark, theme toggle, and staff lock
  - `src/components/RegisterView.jsx` — POS Register, category bar, menu grid, and live order ticket
  - `src/components/ModifierModal.jsx` — Dish preparation, add-ons, and kitchen allergy note modal
  - `src/components/CheckoutModal.jsx` — Split check, gratuity presets, payment methods, and tender keypad
  - `src/components/TablesView.jsx` — Multi-zone dining room floor plan & table inspector
  - `src/components/OrdersView.jsx` — Active dine-in, takeout, and delivery orders queue
  - `src/components/KitchenView.jsx` — Kitchen Display System (KDS) ticket board
  - `src/components/OverviewView.jsx` — Shift KPIs, hourly sales chart, top items, and tender mix
  - `src/data/mockData.js` — Static mock data ready to be swapped with backend APIs later

## Running Locally

```bash
cd frontend
npm install
npm run dev
```

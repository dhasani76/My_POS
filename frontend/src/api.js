const API_BASE =
  import.meta.env.VITE_API_URL ||
  `http://${window.location.hostname || 'localhost'}:8000`;

const WS_BASE = API_BASE.replace(/^http/, 'ws');

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (res.status === 204) return null;

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    throw new Error(data?.detail || `Request failed (${res.status})`);
  }
  return data;
}

export const posApi = {
  // Auth & Timeclock
  getRoster: () => request('/api/auth/roster'),
  pinLogin: (pin, staff_id = null) =>
    request('/api/auth/pin-login', {
      method: 'POST',
      body: JSON.stringify({ pin, staff_id }),
    }),
  timeclock: (staff_id, action, break_minutes = 0) =>
    request('/api/auth/timeclock', {
      method: 'POST',
      body: JSON.stringify({ staff_id, action, break_minutes }),
    }),

  // Floors & Tables
  getFloors: () => request('/api/floors'),
  updateTable: (tableId, payload) =>
    request(`/api/floors/tables/${tableId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  // Menu & Modifiers
  getCategories: () => request('/api/menu/categories'),
  getMenuItems: () => request('/api/menu/items'),
  getModifierGroups: () => request('/api/menu/modifiers'),

  // Orders & Checkout
  getOrders: (activeOnly = true) =>
    request(`/api/orders?active_only=${activeOnly ? 'true' : 'false'}`),
  getOrder: (orderId) => request(`/api/orders/${orderId}`),
  createOrder: (payload) =>
    request('/api/orders', { method: 'POST', body: JSON.stringify(payload) }),
  addOrderItem: (orderId, payload) =>
    request(`/api/orders/${orderId}/items`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateOrderItem: (orderId, itemId, payload) =>
    request(`/api/orders/${orderId}/items/${itemId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  removeOrderItem: (orderId, itemId) =>
    request(`/api/orders/${orderId}/items/${itemId}`, { method: 'DELETE' }),
  fireOrder: (orderId) =>
    request(`/api/orders/${orderId}/fire`, { method: 'POST' }),
  applyDiscount: (orderId, discount_amount) =>
    request(`/api/orders/${orderId}/discount`, {
      method: 'POST',
      body: JSON.stringify({ discount_amount }),
    }),
  checkoutOrder: (orderId, payload) =>
    request(`/api/orders/${orderId}/checkout`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Kitchen Display System (KDS)
  getKdsTickets: (station = null) =>
    request(
      station && station !== 'All Stations'
        ? `/api/kds/tickets?station=${encodeURIComponent(station)}`
        : '/api/kds/tickets'
    ),
  toggleKdsItem: (itemId) =>
    request(`/api/kds/items/${itemId}/toggle`, { method: 'POST' }),
  bumpKdsTicket: (orderId) =>
    request(`/api/kds/tickets/${orderId}/bump`, { method: 'POST' }),

  // Shift Overview & Settings
  getDailySalesReport: () => request('/api/reports/sales?period=daily'),
  getSettings: () => request('/api/settings'),
};

export function connectPosWebSocket(onEvent) {
  let ws;
  let closedByUser = false;
  let reconnectTimer = null;

  const connect = () => {
    ws = new WebSocket(`${WS_BASE}/ws`);
    ws.onmessage = (evt) => {
      try {
        const msg = JSON.parse(evt.data);
        if (msg?.event && msg.event !== 'pong') {
          onEvent(msg);
        }
      } catch {
        // ignore malformed frames
      }
    };
    ws.onclose = () => {
      if (!closedByUser) {
        reconnectTimer = setTimeout(connect, 2500);
      }
    };
  };

  connect();

  return () => {
    closedByUser = true;
    if (reconnectTimer) clearTimeout(reconnectTimer);
    if (ws) ws.close();
  };
}

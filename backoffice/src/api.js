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

export const backofficeApi = {
  // Floors & Tables
  getFloors: () => request('/api/floors'),
  createFloor: (payload) =>
    request('/api/floors', { method: 'POST', body: JSON.stringify(payload) }),
  updateFloor: (id, payload) =>
    request(`/api/floors/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteFloor: (id) => request(`/api/floors/${id}`, { method: 'DELETE' }),
  createTable: (payload) =>
    request('/api/floors/tables', { method: 'POST', body: JSON.stringify(payload) }),
  updateTable: (id, payload) =>
    request(`/api/floors/tables/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteTable: (id) => request(`/api/floors/tables/${id}`, { method: 'DELETE' }),

  // Menu & Modifiers
  getCategories: () => request('/api/menu/categories'),
  createCategory: (payload) =>
    request('/api/menu/categories', { method: 'POST', body: JSON.stringify(payload) }),
  updateCategory: (id, payload) =>
    request(`/api/menu/categories/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteCategory: (id) =>
    request(`/api/menu/categories/${id}`, { method: 'DELETE' }),
  reorderCategories: (payload) =>
    request('/api/menu/categories/reorder', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getMenuItems: () => request('/api/menu/items'),
  createMenuItem: (payload) =>
    request('/api/menu/items', { method: 'POST', body: JSON.stringify(payload) }),
  updateMenuItem: (id, payload) =>
    request(`/api/menu/items/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteMenuItem: (id) => request(`/api/menu/items/${id}`, { method: 'DELETE' }),
  getModifierGroups: () => request('/api/menu/modifiers'),
  createModifierGroup: (payload) =>
    request('/api/menu/modifiers', { method: 'POST', body: JSON.stringify(payload) }),
  updateModifierGroup: (id, payload) =>
    request(`/api/menu/modifiers/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  // Staff & Roles
  getStaff: () => request('/api/staff'),
  createStaff: (payload) =>
    request('/api/staff', { method: 'POST', body: JSON.stringify(payload) }),
  updateStaff: (id, payload) =>
    request(`/api/staff/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteStaff: (id) => request(`/api/staff/${id}`, { method: 'DELETE' }),

  // Reports
  getSalesReport: (period, startDate, endDate) => {
    const params = new URLSearchParams({ period });
    if (period === 'custom' && startDate && endDate) {
      params.set('start_date', startDate);
      params.set('end_date', endDate);
    }
    return request(`/api/reports/sales?${params.toString()}`);
  },
  getEmployeeReport: (period, startDate, endDate, role = 'All') => {
    const params = new URLSearchParams({ period });
    if (period === 'custom' && startDate && endDate) {
      params.set('start_date', startDate);
      params.set('end_date', endDate);
    }
    if (role && role !== 'All') {
      params.set('role', role);
    }
    return request(`/api/reports/employees?${params.toString()}`);
  },

  // Settings, Devices & Activity
  getSettings: () => request('/api/settings'),
  updateSettings: (payload) =>
    request('/api/settings', { method: 'PATCH', body: JSON.stringify(payload) }),
  getDevices: () => request('/api/settings/devices'),
  getActivity: () => request('/api/settings/activity'),
};

export function connectBackofficeWebSocket(onEvent) {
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
        // ignore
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

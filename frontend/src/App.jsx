import { useState, useEffect, useCallback } from 'react';
import SidebarRail from './components/SidebarRail';
import RegisterView from './components/RegisterView';
import TablesView from './components/TablesView';
import OrdersView from './components/OrdersView';
import KitchenView from './components/KitchenView';
import OverviewView from './components/OverviewView';
import PinLockScreen from './components/PinLockScreen';
import { posApi, connectPosWebSocket } from './api';

export default function App() {
  const [activeView, setActiveView] = useState('register');
  const [darkMode, setDarkMode] = useState(false);
  const [isLocked, setIsLocked] = useState(false);

  const [roster, setRoster] = useState([]);
  const [currentStaff, setCurrentStaff] = useState(null);
  const [floors, setFloors] = useState([]);
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [modifierGroups, setModifierGroups] = useState([]);
  const [orders, setOrders] = useState([]);
  const [activeOrderId, setActiveOrderId] = useState(null);
  const [kdsTickets, setKdsTickets] = useState([]);
  const [dailyReport, setDailyReport] = useState(null);
  const [settings, setSettings] = useState(null);
  const [toast, setToast] = useState(null);
  const [loadError, setLoadError] = useState(null);

  const showToast = useCallback((message) => {
    setToast(message);
    setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3000);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const loadAll = useCallback(async () => {
    try {
      const [r, fl, cats, items, mods, ords, kds, rep, sett] = await Promise.all([
        posApi.getRoster(),
        posApi.getFloors(),
        posApi.getCategories(),
        posApi.getMenuItems(),
        posApi.getModifierGroups(),
        posApi.getOrders(true),
        posApi.getKdsTickets(),
        posApi.getDailySalesReport(),
        posApi.getSettings(),
      ]);
      setRoster(r);
      setCurrentStaff((prev) => prev || r.find((u) => u.initials === 'EM') || r[0] || null);
      setFloors(fl);
      setCategories(cats);
      setMenuItems(items);
      setModifierGroups(mods);
      setOrders(ords);
      setActiveOrderId((prev) =>
        prev && ords.some((o) => o.id === prev) ? prev : ords[0]?.id || null
      );
      setKdsTickets(kds);
      setDailyReport(rep);
      setSettings(sett);
      setLoadError(null);
    } catch (err) {
      setLoadError(err.message || 'Could not connect to Cibo e Vino API (port 8000)');
    }
  }, []);

  useEffect(() => {
    loadAll();
    const disconnect = connectPosWebSocket(() => {
      loadAll();
    });
    return disconnect;
  }, [loadAll]);

  const activeOrder = orders.find((o) => o.id === activeOrderId) || null;
  const activeTablesCount = floors
    .flatMap((f) => f.tables || [])
    .filter((t) => t.status === 'occupied' || t.status === 'bill-requested').length;

  const ensureOrder = async () => {
    if (activeOrder) return activeOrder;
    const created = await posApi.createOrder({
      channel: 'Takeout',
      customer_name: 'Walk-In Guest',
      guests: 1,
      server_id: currentStaff?.id || null,
    });
    await loadAll();
    setActiveOrderId(created.id);
    return created;
  };

  const handleCreateOrder = async (payload) => {
    const created = await posApi.createOrder({
      ...payload,
      server_id: currentStaff?.id || null,
    });
    await loadAll();
    setActiveOrderId(created.id);
    setActiveView('register');
    showToast(`Opened ${created.order_number} (${created.destination_label})`);
  };

  const handleAddItem = async (payload) => {
    try {
      const target = await ensureOrder();
      const updated = await posApi.addOrderItem(target.id, payload);
      setOrders((prev) => {
        const exists = prev.some((o) => o.id === updated.id);
        return exists ? prev.map((o) => (o.id === updated.id ? updated : o)) : [updated, ...prev];
      });
      setActiveOrderId(updated.id);
      showToast('Added item to ticket');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleUpdateItemQty = async (itemId, qty) => {
    if (!activeOrder) return;
    const updated = await posApi.updateOrderItem(activeOrder.id, itemId, { qty });
    setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
  };

  const handleRemoveItem = async (itemId) => {
    if (!activeOrder) return;
    const updated = await posApi.removeOrderItem(activeOrder.id, itemId);
    setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
  };

  const handleFireOrder = async () => {
    if (!activeOrder) return;
    await posApi.fireOrder(activeOrder.id);
    await loadAll();
    showToast(`Fired ${activeOrder.order_number} to Kitchen (KDS)`);
  };

  const handleApplyDiscount = async (discount_amount) => {
    if (!activeOrder) return;
    const updated = await posApi.applyDiscount(activeOrder.id, discount_amount);
    setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
    showToast(discount_amount > 0 ? 'Applied 10% discount' : 'Removed discount');
  };

  const handleCheckoutOrder = async (payload) => {
    if (!activeOrder) return;
    const paid = await posApi.checkoutOrder(activeOrder.id, payload);
    await loadAll();
    showToast(`Paid ${paid.order_number} ($${paid.total.toFixed(2)}) via ${payload.payment_method}`);
  };

  const handleSelectTableForRegister = async (table) => {
    if (table.active_order_id) {
      setActiveOrderId(table.active_order_id);
      setActiveView('register');
      return;
    }
    await handleCreateOrder({
      channel: 'Dine-In',
      table_id: table.id,
      guests: Math.min(2, table.seats),
      customer_name: `${table.code} Guests`,
    });
  };

  const handleUpdateTableStatus = async (tableId, status) => {
    await posApi.updateTable(tableId, { status });
    await loadAll();
    showToast(`Updated table status to ${status}`);
  };

  const handleToggleKdsItem = async (itemId) => {
    await posApi.toggleKdsItem(itemId);
    await loadAll();
  };

  const handleBumpKdsTicket = async (orderId) => {
    await posApi.bumpKdsTicket(orderId);
    await loadAll();
    showToast('Ticket bumped from Kitchen Display');
  };

  if (isLocked) {
    return (
      <PinLockScreen
        roster={roster}
        currentStaff={currentStaff}
        activeTablesCount={activeTablesCount}
        onUnlock={(staff) => {
          setCurrentStaff(staff);
          setIsLocked(false);
          showToast(`Signed in as ${staff.name}`);
        }}
        onRefreshRoster={loadAll}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
      />
    );
  }

  return (
    <div className="relative flex h-screen w-screen overflow-hidden bg-[#F6F5F1] text-[#1C1917] dark:bg-[#121110] dark:text-[#F5F3EF] transition-colors duration-200">
      <SidebarRail
        activeView={activeView}
        onSelectView={setActiveView}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        currentStaff={currentStaff}
        onLockScreen={() => setIsLocked(true)}
        counts={{
          tables: activeTablesCount,
          orders: orders.length,
          kitchen: kdsTickets.length,
        }}
      />

      <main className="flex min-w-0 flex-1 overflow-hidden">
        {loadError && (
          <div className="fixed top-4 right-4 z-50 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-800 shadow-lg">
            {loadError}
          </div>
        )}

        {activeView === 'register' && (
          <RegisterView
            categories={categories}
            menuItems={menuItems}
            modifierGroups={modifierGroups}
            activeOrder={activeOrder}
            currentStaff={currentStaff}
            settings={settings}
            onGoToTables={() => setActiveView('tables')}
            onCreateOrder={handleCreateOrder}
            onAddItem={handleAddItem}
            onUpdateItemQty={handleUpdateItemQty}
            onRemoveItem={handleRemoveItem}
            onFireOrder={handleFireOrder}
            onApplyDiscount={handleApplyDiscount}
            onCheckoutOrder={handleCheckoutOrder}
          />
        )}
        {activeView === 'tables' && (
          <TablesView
            floors={floors}
            onSelectTableForRegister={handleSelectTableForRegister}
            onUpdateTableStatus={handleUpdateTableStatus}
          />
        )}
        {activeView === 'orders' && (
          <OrdersView
            orders={orders}
            onOpenOrder={(id) => {
              setActiveOrderId(id);
              setActiveView('register');
            }}
          />
        )}
        {activeView === 'kitchen' && (
          <KitchenView
            tickets={kdsTickets}
            onToggleItem={handleToggleKdsItem}
            onBumpTicket={handleBumpKdsTicket}
          />
        )}
        {activeView === 'overview' && (
          <OverviewView dailyReport={dailyReport} onRefresh={loadAll} />
        )}
      </main>

      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-[#1C1917] px-4 py-2.5 text-xs font-semibold text-white shadow-xl border border-stone-700">
          {toast}
        </div>
      )}
    </div>
  );
}

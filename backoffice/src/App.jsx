import { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import FloorBuilderView from './components/FloorBuilderView';
import CategoriesView from './components/CategoriesView';
import MenuEditorView from './components/MenuEditorView';
import StaffManagerView from './components/StaffManagerView';
import ReportsView from './components/ReportsView';
import SettingsView from './components/SettingsView';
import { backofficeApi, connectBackofficeWebSocket } from './api';

export default function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [darkMode, setDarkMode] = useState(false);

  const [floors, setFloors] = useState([]);
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [modifierGroups, setModifierGroups] = useState([]);
  const [staff, setStaff] = useState([]);
  const [devices, setDevices] = useState([]);
  const [activity, setActivity] = useState([]);
  const [settings, setSettings] = useState(null);
  const [dailySales, setDailySales] = useState(null);
  const [toast, setToast] = useState(null);
  const [loadError, setLoadError] = useState(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const loadAll = useCallback(async () => {
    try {
      const [fl, cats, items, mods, stf, devs, act, sett, daily] = await Promise.all([
        backofficeApi.getFloors(),
        backofficeApi.getCategories(),
        backofficeApi.getMenuItems(),
        backofficeApi.getModifierGroups(),
        backofficeApi.getStaff(),
        backofficeApi.getDevices(),
        backofficeApi.getActivity(),
        backofficeApi.getSettings(),
        backofficeApi.getSalesReport('daily'),
      ]);
      setFloors(fl);
      setCategories(cats);
      setMenuItems(items);
      setModifierGroups(mods);
      setStaff(stf);
      setDevices(devs);
      setActivity(act);
      setSettings(sett);
      setDailySales(daily);
      setLoadError(null);
    } catch (err) {
      setLoadError(err.message || 'Could not connect to FastAPI backend on port 8000');
    }
  }, []);

  useEffect(() => {
    loadAll();
    const disconnect = connectBackofficeWebSocket(() => {
      loadAll();
    });
    return disconnect;
  }, [loadAll]);

  return (
    <div className="relative flex h-screen w-screen overflow-hidden bg-[#F6F5F1] text-[#1C1917] dark:bg-[#121110] dark:text-[#F5F3EF] transition-colors duration-200">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        counts={{
          floors: floors.length,
          categories: categories.length,
          menu: menuItems.length,
          staff: staff.length,
          devices: devices.length,
        }}
        onRefreshAll={async () => {
          await loadAll();
          showToast('Synced live data with FastAPI');
        }}
      />

      <main className="flex min-w-0 flex-1 overflow-hidden">
        {loadError && (
          <div className="fixed top-4 right-4 z-50 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-800 shadow-lg">
            {loadError}
          </div>
        )}

        {activeView === 'dashboard' && (
          <DashboardView
            floors={floors}
            menuItems={menuItems}
            staff={staff}
            devices={devices}
            activity={activity}
            dailySales={dailySales}
            onNavigate={setActiveView}
          />
        )}
        {activeView === 'floors' && (
          <FloorBuilderView
            floors={floors}
            onRefresh={loadAll}
            showToast={showToast}
          />
        )}
        {activeView === 'categories' && (
          <CategoriesView
            categories={categories}
            settings={settings}
            onRefresh={loadAll}
            showToast={showToast}
          />
        )}
        {activeView === 'menu' && (
          <MenuEditorView
            categories={categories}
            menuItems={menuItems}
            modifierGroups={modifierGroups}
            onRefresh={loadAll}
            showToast={showToast}
          />
        )}
        {activeView === 'staff' && (
          <StaffManagerView
            staff={staff}
            onRefresh={loadAll}
            showToast={showToast}
          />
        )}
        {activeView === 'reports' && <ReportsView showToast={showToast} />}
        {activeView === 'settings' && (
          <SettingsView
            settings={settings}
            devices={devices}
            onRefresh={loadAll}
            showToast={showToast}
          />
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

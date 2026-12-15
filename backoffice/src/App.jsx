import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import FloorBuilderView from './components/FloorBuilderView';
import MenuEditorView from './components/MenuEditorView';
import StaffManagerView from './components/StaffManagerView';
import ReportsView from './components/ReportsView';
import SettingsView from './components/SettingsView';

export default function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#F6F5F1] text-[#1C1917] dark:bg-[#121110] dark:text-[#F5F3EF] transition-colors duration-200">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
      />

      <main className="flex min-w-0 flex-1 overflow-hidden">
        {activeView === 'dashboard' && (
          <DashboardView onNavigate={setActiveView} />
        )}
        {activeView === 'floors' && <FloorBuilderView />}
        {activeView === 'menu' && <MenuEditorView />}
        {activeView === 'staff' && <StaffManagerView />}
        {activeView === 'reports' && <ReportsView />}
        {activeView === 'settings' && <SettingsView />}
      </main>
    </div>
  );
}

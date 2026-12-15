import { useState, useEffect } from 'react';
import SidebarRail from './components/SidebarRail';
import RegisterView from './components/RegisterView';
import TablesView from './components/TablesView';
import OrdersView from './components/OrdersView';
import KitchenView from './components/KitchenView';
import OverviewView from './components/OverviewView';
import PinLockScreen from './components/PinLockScreen';
import { STAFF_MEMBERS } from './data/mockData';

export default function App() {
  const [activeView, setActiveView] = useState('register');
  const [darkMode, setDarkMode] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [currentStaff, setCurrentStaff] = useState(STAFF_MEMBERS[0]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const handleUnlock = (staffMember) => {
    setCurrentStaff(staffMember);
    setIsLocked(false);
  };

  if (isLocked) {
    return (
      <PinLockScreen
        currentStaff={currentStaff}
        onUnlock={handleUnlock}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
      />
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#F6F5F1] text-[#1C1917] dark:bg-[#121110] dark:text-[#F5F3EF] transition-colors duration-200">
      <SidebarRail
        activeView={activeView}
        onSelectView={setActiveView}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        currentStaff={currentStaff}
        onLockScreen={() => setIsLocked(true)}
      />

      <main className="flex min-w-0 flex-1 overflow-hidden">
        {activeView === 'register' && (
          <RegisterView
            onGoToTables={() => setActiveView('tables')}
            currentStaff={currentStaff}
          />
        )}
        {activeView === 'tables' && (
          <TablesView onOpenRegister={() => setActiveView('register')} />
        )}
        {activeView === 'orders' && (
          <OrdersView onOpenRegister={() => setActiveView('register')} />
        )}
        {activeView === 'kitchen' && <KitchenView />}
        {activeView === 'overview' && <OverviewView />}
      </main>
    </div>
  );
}

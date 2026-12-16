import {
  LayoutGrid,
  UtensilsCrossed,
  ClipboardList,
  ChefHat,
  BarChart3,
  Wine,
  Sun,
  Moon,
  Lock,
} from 'lucide-react';

export default function SidebarRail({
  activeView,
  onSelectView,
  darkMode,
  onToggleDarkMode,
  currentStaff,
  onLockScreen,
  counts = { tables: 0, orders: 0, kitchen: 0 },
}) {
  const navItems = [
    { id: 'register', label: 'Register', icon: UtensilsCrossed },
    { id: 'tables', label: 'Tables', icon: LayoutGrid, badge: counts.tables > 0 ? String(counts.tables) : null },
    { id: 'orders', label: 'Orders', icon: ClipboardList, badge: counts.orders > 0 ? String(counts.orders) : null },
    { id: 'kitchen', label: 'Kitchen', icon: ChefHat, badge: counts.kitchen > 0 ? String(counts.kitchen) : null, alert: counts.kitchen > 0 },
    { id: 'overview', label: 'Overview', icon: BarChart3 },
  ];

  return (
    <aside className="flex h-full w-[90px] shrink-0 flex-col items-center justify-between bg-[#181412] border-r border-stone-800/80 py-4 text-stone-300 select-none">
      <div className="flex flex-col items-center gap-5 w-full">
        <div className="flex flex-col items-center gap-1.5 px-1 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C84B31] to-[#8C2430] text-white shadow-lg shadow-[#C84B31]/25">
            <Wine className="h-5 w-5 stroke-[2.2]" />
          </div>
          <span className="font-brand text-[13px] font-bold leading-tight tracking-wide text-stone-100">
            Cibo e Vino
          </span>
        </div>

        <nav className="flex w-full flex-col items-center gap-1.5 px-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`group relative flex w-full flex-col items-center justify-center gap-1 rounded-xl py-2.5 px-1 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#D95D39] text-white shadow-md shadow-[#D95D39]/25'
                    : 'text-stone-400 hover:bg-stone-800/80 hover:text-stone-100'
                }`}
              >
                <div className="relative">
                  <Icon className="h-5 w-5 stroke-[2]" />
                </div>
                {item.badge && !isActive && (
                  <span
                    className={`absolute top-1.5 right-1.5 rounded-full px-1.5 py-0.5 text-[9px] font-bold leading-none tabular-nums ${
                      item.alert
                        ? 'bg-amber-500 text-stone-950'
                        : 'bg-stone-700 text-stone-200'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
                <span className="text-[11px] font-medium tracking-tight">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex w-full flex-col items-center gap-2 px-2">
        <button
          type="button"
          onClick={onToggleDarkMode}
          title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="flex w-full flex-col items-center gap-1 rounded-xl bg-stone-900/80 border border-stone-800 py-2 text-stone-300 hover:bg-stone-800 hover:text-white transition-colors cursor-pointer"
        >
          {darkMode ? (
            <Sun className="h-4 w-4 text-amber-400" />
          ) : (
            <Moon className="h-4 w-4 text-stone-300" />
          )}
          <span className="text-[10px] font-medium text-stone-400">
            {darkMode ? 'Light' : 'Dark'}
          </span>
        </button>

        <button
          type="button"
          onClick={onLockScreen}
          title="Lock Screen / Switch Staff"
          aria-label="Lock Screen / Switch Staff"
          className="flex w-full flex-col items-center gap-1 rounded-xl py-2 text-stone-400 hover:bg-stone-800 hover:text-stone-100 transition-colors cursor-pointer"
        >
          <Lock className="h-4 w-4" />
          <span className="text-[10px] font-medium">Lock</span>
        </button>

        {currentStaff && (
          <button
            type="button"
            onClick={onLockScreen}
            title={`${currentStaff.name} • ${currentStaff.role} (Click to switch)`}
            className="mt-1 flex flex-col items-center gap-1 rounded-xl p-1 hover:bg-stone-800/70 transition-colors cursor-pointer"
          >
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-full border text-xs font-bold ${currentStaff.avatar_tone}`}
            >
              {currentStaff.initials}
            </div>
            <span className="text-[10px] font-medium text-stone-400 truncate max-w-[74px]">
              {currentStaff.short_name.split(' ')[0]}
            </span>
          </button>
        )}
      </div>
    </aside>
  );
}

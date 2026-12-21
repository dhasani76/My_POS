import {
  LayoutDashboard,
  Map,
  FolderTree,
  UtensilsCrossed,
  Users,
  BarChart3,
  Settings,
  Wine,
  Sun,
  Moon,
  Tablet,
  RefreshCw,
} from 'lucide-react';

export default function Sidebar({
  activeView,
  onSelectView,
  darkMode,
  onToggleDarkMode,
  counts = { floors: 0, categories: 0, menu: 0, staff: 0, devices: 0 },
  onRefreshAll,
}) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'floors', label: 'Floors & Tables', icon: Map, badge: String(counts.floors) },
    { id: 'categories', label: 'Categories', icon: FolderTree, badge: String(counts.categories) },
    { id: 'menu', label: 'Menu & Modifiers', icon: UtensilsCrossed, badge: String(counts.menu) },
    { id: 'staff', label: 'Staff & Roles', icon: Users, badge: String(counts.staff) },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'settings', label: 'Settings & Devices', icon: Settings },
  ];

  return (
    <aside className="flex h-full w-[256px] shrink-0 flex-col justify-between bg-[#181412] border-r border-stone-800/90 text-stone-300 select-none">
      <div>
        <div className="flex items-center gap-3 border-b border-stone-800/80 px-5 py-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#C84B31] to-[#8C2430] text-white shadow-lg shadow-[#C84B31]/25">
            <Wine className="h-5 w-5 stroke-[2.2]" />
          </div>
          <div className="min-w-0">
            <div className="font-brand text-2xl font-bold leading-none tracking-wide text-stone-50">
              Cibo e Vino
            </div>
            <div className="mt-1 flex items-center gap-1.5">
              <span className="rounded bg-[#D95D39]/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F48A69]">
                Back Office
              </span>
            </div>
          </div>
        </div>

        <div className="px-3 py-5">
          <div className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-stone-500">
            Management
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectView(item.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#D95D39] text-white shadow-md shadow-[#D95D39]/20'
                      : 'text-stone-400 hover:bg-stone-800/80 hover:text-stone-100'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 stroke-[2]" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge && (
                    <span
                      className={`rounded-md px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-stone-800 text-stone-400'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="space-y-3 border-t border-stone-800/80 p-4">
        <div className="rounded-xl border border-stone-800 bg-stone-900/75 p-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-stone-200">
              <Tablet className="h-3.5 w-3.5 text-emerald-400" />
              <span>{counts.devices} Tablets Synced</span>
            </span>
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
          </div>
          <p className="mt-1 text-[11px] text-stone-400">
            Android POS &amp; KDS • FastAPI Live
          </p>
          <button
            type="button"
            onClick={onRefreshAll}
            className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-stone-800 py-1.5 text-[11px] font-semibold text-stone-200 hover:bg-stone-700 transition-colors cursor-pointer"
          >
            <RefreshCw className="h-3 w-3" />
            <span>Refresh Live Data</span>
          </button>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 border border-emerald-400/30 text-xs font-bold text-emerald-200">
              SR
            </div>
            <div className="min-w-0">
              <div className="truncate text-xs font-bold text-stone-100">
                Sofia Rossi
              </div>
              <div className="truncate text-[10px] text-stone-400">
                Owner / Manager
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleDarkMode}
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-stone-800 bg-stone-900 text-stone-300 hover:bg-stone-800 hover:text-white transition-colors cursor-pointer"
          >
            {darkMode ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </aside>
  );
}

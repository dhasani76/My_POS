import {
  TrendingUp,
  Map,
  UtensilsCrossed,
  Users,
  Tablet,
  ArrowRight,
  Clock,
  CheckCircle2,
  Plus,
} from 'lucide-react';

function timeAgo(iso) {
  if (!iso) return 'Just now';
  const mins = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function DashboardView({
  floors,
  menuItems,
  staff,
  devices,
  activity,
  dailySales,
  onNavigate,
}) {
  const totalTables = floors.reduce((s, f) => s + f.table_count, 0);
  const totalSeats = floors.reduce((s, f) => s + f.total_seats, 0);
  const outOfStockCount = menuItems.filter((i) => !i.in_stock).length;
  const onShiftCount = staff.filter((u) => u.status === 'On Shift').length;

  const kpis = [
    {
      label: 'Today’s Gross Sales',
      value: `$${(dailySales?.gross_sales || 0).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      delta: `${dailySales?.orders_count || 0} orders`,
      sub: `Avg check $${(dailySales?.avg_check || 0).toFixed(2)}`,
    },
    {
      label: 'Floors & Capacity',
      value: `${floors.length} Floors • ${totalSeats} Seats`,
      delta: `${totalTables} Tables`,
      sub: floors.map((f) => f.name).join(', ') || 'No floors yet',
    },
    {
      label: 'Published Menu Items',
      value: `${menuItems.length} Items`,
      delta: `${outOfStockCount} 86’d`,
      sub: 'Live synced with POS tablets',
    },
    {
      label: 'Active Staff Roster',
      value: `${staff.length} Members`,
      delta: `${onShiftCount} On Shift`,
      sub: '4-digit PIN login enabled',
    },
  ];

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E2DA] bg-white px-8 py-5 dark:border-[#2B2724] dark:bg-[#1A1816]">
        <div>
          <h1 className="font-display text-2xl font-bold text-stone-900 dark:text-stone-100">
            Back Office Overview
          </h1>
          <p className="mt-0.5 text-sm text-stone-500 dark:text-stone-400">
            Manage Cibo e Vino floor layouts, menus, staff access, reports, and connected Android tablets
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('floors')}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-4 py-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 dark:border-[#2B2724] dark:bg-[#22201D] dark:text-stone-200 dark:hover:bg-[#2C2926] cursor-pointer"
          >
            <Map className="h-4 w-4" />
            <span>Edit Floor Plan</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('menu')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#D95D39] px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-[#D95D39]/25 hover:bg-[#C24D2B] transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>Manage Menu</span>
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-8 space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-2xl border border-[#E5E2DA] bg-white p-5 shadow-2xs dark:border-[#2B2724] dark:bg-[#1A1816]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                  {kpi.label}
                </span>
                <span className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  <TrendingUp className="h-3 w-3" />
                  {kpi.delta}
                </span>
              </div>
              <div className="mt-2.5 font-display text-2xl font-bold text-stone-900 dark:text-stone-50 tabular-nums">
                {kpi.value}
              </div>
              <p className="mt-1 text-xs text-stone-400 dark:text-stone-500 truncate">
                {kpi.sub}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              id: 'floors',
              title: 'Floors & Tables Builder',
              desc: 'Create dining zones, add or remove tables, configure shapes & seat counts.',
              cta: 'Open Floor Builder',
              icon: Map,
              accent: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
            },
            {
              id: 'menu',
              title: 'Menu & Modifiers Editor',
              desc: 'Add dishes, adjust prices, toggle 86’d stock, KDS stations, and add-ons.',
              cta: 'Manage Menu',
              icon: UtensilsCrossed,
              accent: 'bg-[#FDF0EC] text-[#C24D2B] dark:bg-[#D95D39]/20 dark:text-[#F48A69]',
            },
            {
              id: 'staff',
              title: 'Staff, PINs & Permissions',
              desc: 'Create team accounts, assign 4-digit tablet PINs, and control manager overrides.',
              cta: 'Manage Team',
              icon: Users,
              accent: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onNavigate(card.id)}
                className="group flex flex-col justify-between rounded-2xl border border-[#E5E2DA] bg-white p-6 text-left shadow-2xs hover:border-[#D95D39]/60 hover:shadow-md dark:border-[#2B2724] dark:bg-[#1A1816] dark:hover:border-[#D95D39]/60 transition-all cursor-pointer"
              >
                <div>
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 font-display text-base font-bold text-stone-900 dark:text-stone-100">
                    {card.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-500 dark:text-stone-400">
                    {card.desc}
                  </p>
                </div>

                <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#D95D39] group-hover:gap-2.5 transition-all">
                  <span>{card.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="rounded-2xl border border-[#E5E2DA] bg-white p-6 shadow-2xs dark:border-[#2B2724] dark:bg-[#1A1816] xl:col-span-7">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-bold text-stone-900 dark:text-stone-100">
                  Connected Android Tablets &amp; KDS
                </h2>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  Changes saved here sync live over WebSockets to every floor tablet
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:border-emerald-800/70 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                All Online
              </span>
            </div>

            <div className="mt-4 divide-y divide-[#F0EEE8] dark:divide-[#262320]">
              {devices.map((dev) => (
                <div
                  key={dev.id}
                  className="flex items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-0"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FAF9F6] border border-[#E5E2DA] text-stone-600 dark:bg-[#121110] dark:border-[#2B2724] dark:text-stone-300">
                      <Tablet className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-stone-900 dark:text-stone-100">
                        {dev.name}
                      </div>
                      <div className="truncate text-xs text-stone-500 dark:text-stone-400">
                        {dev.device_type} • {dev.app_version}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      {dev.status}
                    </span>
                    <div className="mt-0.5 font-mono text-[11px] text-stone-400">
                      Synced {timeAgo(dev.last_seen)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E5E2DA] bg-white p-6 shadow-2xs dark:border-[#2B2724] dark:bg-[#1A1816] xl:col-span-5">
            <h2 className="font-display text-base font-bold text-stone-900 dark:text-stone-100">
              Recent Back Office Changes
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Live database audit trail
            </p>

            <div className="mt-5 space-y-4">
              {activity.slice(0, 6).map((entry) => (
                <div key={entry.id} className="flex items-start gap-3">
                  <span className="mt-1 h-2 w-2 rounded-full bg-[#D95D39] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-stone-800 dark:text-stone-200 leading-relaxed">
                      <span className="font-bold">{entry.user_name}</span> {entry.action}
                    </p>
                    <div className="mt-1 flex items-center gap-2 text-[11px] text-stone-400 dark:text-stone-500">
                      <span className="rounded bg-stone-100 px-1.5 py-0.5 font-medium text-stone-600 dark:bg-[#24211E] dark:text-stone-300">
                        {entry.target}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {timeAgo(entry.created_at)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

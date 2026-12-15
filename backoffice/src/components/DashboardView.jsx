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
import {
  CONNECTED_DEVICES,
  RECENT_ACTIVITY,
} from '../data/mockBackofficeData';

const KPIS = [
  { label: 'Today’s Net Sales', value: '$4,892.40', delta: '+14.2%', sub: '86 completed checks' },
  { label: 'Floors & Capacity', value: '3 Floors • 82 Seats', delta: '21 Tables', sub: 'Main, Patio & Bar' },
  { label: 'Published Menu Items', value: '12 Items', delta: '1 86’d', sub: '5 categories • 4 mod groups' },
  { label: 'Active Staff Roster', value: '6 Members', delta: '5 On Shift', sub: 'PIN login enabled' },
];

export default function DashboardView({ onNavigate }) {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      {/* Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E2DA] bg-white px-8 py-5 dark:border-[#2B2724] dark:bg-[#1A1816]">
        <div>
          <h1 className="font-display text-2xl font-bold text-stone-900 dark:text-stone-100">
            Back Office Overview
          </h1>
          <p className="mt-0.5 text-sm text-stone-500 dark:text-stone-400">
            Manage Cibo e Vino floor layouts, menus, staff access, and connected Android tablets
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
            <span>New Menu Item</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-8 space-y-6">
        {/* KPI Row */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {KPIS.map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-2xl border border-[#E5E2DA] bg-white p-5 shadow-2xs dark:border-[#2B2724] dark:bg-[#1A1816]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                  {kpi.label}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  <TrendingUp className="h-3 w-3" />
                  {kpi.delta}
                </span>
              </div>
              <div className="mt-2.5 font-display text-2xl font-bold text-stone-900 dark:text-stone-50 tabular-nums">
                {kpi.value}
              </div>
              <p className="mt-1 text-xs text-stone-400 dark:text-stone-500">
                {kpi.sub}
              </p>
            </div>
          ))}
        </div>

        {/* Quick Management Modules */}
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
              desc: 'Add dishes, adjust prices, manage 86’d stock, KDS stations, and add-ons.',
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

        {/* Bottom 2-Column Row: Connected Android Tablets + Activity Log */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Connected Tablets */}
          <div className="rounded-2xl border border-[#E5E2DA] bg-white p-6 shadow-2xs dark:border-[#2B2724] dark:bg-[#1A1816] xl:col-span-7">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-bold text-stone-900 dark:text-stone-100">
                  Connected Android Tablets &amp; KDS
                </h2>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  Changes saved here sync live to every floor tablet
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:border-emerald-800/70 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                All Online
              </span>
            </div>

            <div className="mt-4 divide-y divide-[#F0EEE8] dark:divide-[#262320]">
              {CONNECTED_DEVICES.map((dev) => (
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
                        {dev.type} • {dev.appVersion}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      {dev.status}
                    </span>
                    <div className="mt-0.5 font-mono text-[11px] text-stone-400">
                      Synced {dev.lastSync}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Activity Feed */}
          <div className="rounded-2xl border border-[#E5E2DA] bg-white p-6 shadow-2xs dark:border-[#2B2724] dark:bg-[#1A1816] xl:col-span-5">
            <h2 className="font-display text-base font-bold text-stone-900 dark:text-stone-100">
              Recent Back Office Changes
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Audit trail across menus, floor layouts, and users
            </p>

            <div className="mt-5 space-y-4">
              {RECENT_ACTIVITY.map((entry) => (
                <div key={entry.id} className="flex items-start gap-3">
                  <span className="mt-1 h-2 w-2 rounded-full bg-[#D95D39] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-stone-800 dark:text-stone-200 leading-relaxed">
                      <span className="font-bold">{entry.user}</span> {entry.action}
                    </p>
                    <div className="mt-1 flex items-center gap-2 text-[11px] text-stone-400 dark:text-stone-500">
                      <span className="rounded bg-stone-100 px-1.5 py-0.5 font-medium text-stone-600 dark:bg-[#24211E] dark:text-stone-300">
                        {entry.target}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {entry.time}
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

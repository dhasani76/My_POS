import { TrendingUp, Calendar, Download } from 'lucide-react';
import { OVERVIEW_METRICS } from '../data/mockData';

export default function OverviewView() {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E2DA] bg-white px-6 py-4 dark:border-[#2B2724] dark:bg-[#1A1816]">
        <div>
          <h1 className="font-display text-xl font-bold text-stone-900 dark:text-stone-100">
            Shift &amp; Sales Overview
          </h1>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Cibo e Vino • Live Service Snapshot • Tuesday, Dec 15
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="inline-flex items-center gap-2 rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2 text-xs font-semibold text-stone-700 dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-300">
            <Calendar className="h-3.5 w-3.5 text-stone-500 dark:text-stone-400" />
            <span>Today • All Shifts</span>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1C1917] px-3.5 py-2 text-xs font-semibold text-white hover:bg-stone-800 dark:bg-[#D95D39] dark:hover:bg-[#C24D2B] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Closeout Report</span>
          </button>
        </div>
      </header>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* KPI Row */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {OVERVIEW_METRICS.kpis.map((kpi) => (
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
              <div className="mt-2 font-mono text-3xl font-bold text-stone-900 dark:text-stone-50 tabular-nums">
                {kpi.value}
              </div>
              <p className="mt-1 text-xs text-stone-400 dark:text-stone-500">
                {kpi.sub}
              </p>
            </div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Hourly Sales Visual Bar Chart */}
          <div className="rounded-2xl border border-[#E5E2DA] bg-white p-6 shadow-2xs dark:border-[#2B2724] dark:bg-[#1A1816] xl:col-span-7">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-bold text-stone-900 dark:text-stone-100">
                  Hourly Net Sales
                </h2>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  Peak dinner hour currently tracking at $1,090
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs text-stone-500 dark:text-stone-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#D95D39]" />
                  Current Hour
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-stone-800 dark:bg-stone-300" />
                  Completed
                </span>
              </div>
            </div>

            <div className="mt-8 flex h-56 items-end justify-between gap-2.5 border-b border-[#E5E2DA] dark:border-[#2B2724] pb-3">
              {OVERVIEW_METRICS.hourlySales.map((bar) => (
                <div
                  key={bar.hour}
                  className="group flex flex-1 flex-col items-center gap-2 h-full justify-end"
                >
                  <span className="font-mono text-[10px] font-semibold text-stone-400 opacity-0 group-hover:opacity-100 transition-opacity tabular-nums">
                    ${bar.amount}
                  </span>
                  <div
                    style={{ height: `${bar.height}%` }}
                    className={`w-full max-w-[40px] rounded-t-xl transition-all ${
                      bar.current
                        ? 'bg-[#D95D39] shadow-md shadow-[#D95D39]/25'
                        : bar.projected
                        ? 'border-2 border-dashed border-stone-300 bg-stone-100/70 dark:border-stone-600 dark:bg-stone-800/40'
                        : 'bg-stone-800 hover:bg-stone-700 dark:bg-stone-300/85 dark:hover:bg-stone-200'
                    }`}
                  />
                </div>
              ))}
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-2.5">
              {OVERVIEW_METRICS.hourlySales.map((bar) => (
                <span
                  key={bar.hour}
                  className={`flex-1 text-center font-mono text-[11px] ${
                    bar.current
                      ? 'font-bold text-[#D95D39]'
                      : 'text-stone-500 dark:text-stone-400'
                  }`}
                >
                  {bar.hour}
                </span>
              ))}
            </div>
          </div>

          {/* Top Selling Items */}
          <div className="rounded-2xl border border-[#E5E2DA] bg-white p-6 shadow-2xs dark:border-[#2B2724] dark:bg-[#1A1816] xl:col-span-5">
            <h2 className="font-display text-base font-bold text-stone-900 dark:text-stone-100">
              Top Selling Dishes
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Ranked by shift gross revenue
            </p>

            <div className="mt-5 space-y-4">
              {OVERVIEW_METRICS.topItems.map((item) => (
                <div key={item.name}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-stone-800 dark:text-stone-200">
                      {item.name}
                    </span>
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs text-stone-400 dark:text-stone-500 tabular-nums">
                        {item.sold} sold
                      </span>
                      <span className="font-mono font-bold text-stone-900 dark:text-stone-100 tabular-nums">
                        {item.revenue}
                      </span>
                    </div>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#F0EEE8] dark:bg-[#262320]">
                    <div
                      style={{ width: `${item.share}%` }}
                      className="h-full rounded-full bg-[#D95D39]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Payment Tender Breakdown */}
        <div className="rounded-2xl border border-[#E5E2DA] bg-white p-6 shadow-2xs dark:border-[#2B2724] dark:bg-[#1A1816]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-stone-900 dark:text-stone-100">
                Payment Tender Mix
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Distribution across terminal payments and integrated channels
              </p>
            </div>
            <span className="font-mono text-sm font-bold text-stone-900 dark:text-stone-100 tabular-nums">
              $4,892.40 total
            </span>
          </div>

          <div className="mt-4 flex h-3.5 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-[#262320]">
            {OVERVIEW_METRICS.tenders.map((t) => (
              <div
                key={t.label}
                style={{ width: `${t.percent}%` }}
                className={`${t.color} h-full`}
              />
            ))}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {OVERVIEW_METRICS.tenders.map((t) => (
              <div
                key={t.label}
                className="rounded-xl border border-[#F0EEE8] bg-[#FAF9F6] p-3 dark:border-[#2B2724] dark:bg-[#121110]"
              >
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${t.color}`} />
                  <span className="text-xs font-medium text-stone-600 dark:text-stone-300">
                    {t.label}
                  </span>
                </div>
                <div className="mt-1.5 flex items-baseline justify-between">
                  <span className="font-mono text-base font-bold text-stone-900 dark:text-stone-100 tabular-nums">
                    {t.amount}
                  </span>
                  <span className="font-mono text-xs font-semibold text-stone-400 dark:text-stone-500">
                    {t.percent}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

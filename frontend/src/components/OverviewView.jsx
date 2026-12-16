import { TrendingUp, Calendar, RefreshCw } from 'lucide-react';

const formatCurrency = (v) =>
  `$${(v || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function OverviewView({ dailyReport, onRefresh }) {
  const report = dailyReport || {
    label: 'Daily Shift Snapshot',
    gross_sales: 0,
    net_sales: 0,
    orders_count: 0,
    avg_check: 0,
    tips_total: 0,
    trend: [],
    top_items: [],
    tenders: {},
  };

  const tenderTotal = Object.values(report.tenders || {}).reduce((s, v) => s + v, 0);
  const tenderEntries = [
    { key: 'card', label: 'Credit / Tap to Pay', color: 'bg-[#D95D39]' },
    { key: 'cash', label: 'Cash', color: 'bg-stone-800 dark:bg-stone-300' },
    { key: 'mobile', label: 'Mobile Pay', color: 'bg-amber-500' },
    { key: 'gift', label: 'Gift Cards', color: 'bg-emerald-600' },
  ].map((t) => {
    const amount = report.tenders?.[t.key] || 0;
    const pct = tenderTotal > 0 ? Math.round((amount / tenderTotal) * 100) : 0;
    return { ...t, amount, percent: pct };
  });

  const maxTopRev = Math.max(...(report.top_items || []).map((i) => i.revenue), 1);

  const kpis = [
    {
      label: 'Gross Sales (Today)',
      value: formatCurrency(report.gross_sales),
      delta: 'Live',
      sub: `Net: ${formatCurrency(report.net_sales)}`,
    },
    {
      label: 'Paid Orders',
      value: String(report.orders_count),
      delta: 'Today',
      sub: 'Closed checks synced to DB',
    },
    {
      label: 'Average Check',
      value: formatCurrency(report.avg_check),
      delta: 'Live',
      sub: 'Per completed order',
    },
    {
      label: 'Collected Tips',
      value: formatCurrency(report.tips_total),
      delta: 'Shift',
      sub: 'Card + cash gratuity',
    },
  ];

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E2DA] bg-white px-6 py-4 dark:border-[#2B2724] dark:bg-[#1A1816]">
        <div>
          <h1 className="font-display text-xl font-bold text-stone-900 dark:text-stone-100">
            Shift &amp; Sales Overview
          </h1>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Cibo e Vino • {report.label}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="inline-flex items-center gap-2 rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2 text-xs font-semibold text-stone-700 dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-300">
            <Calendar className="h-3.5 w-3.5 text-stone-500 dark:text-stone-400" />
            <span>Live Today</span>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1C1917] px-3.5 py-2 text-xs font-semibold text-white hover:bg-stone-800 dark:bg-[#D95D39] dark:hover:bg-[#C24D2B] cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((kpi) => (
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

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="rounded-2xl border border-[#E5E2DA] bg-white p-6 shadow-2xs dark:border-[#2B2724] dark:bg-[#1A1816] xl:col-span-7">
            <h2 className="font-display text-base font-bold text-stone-900 dark:text-stone-100">
              Hourly Net Sales (Live)
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Updates automatically as checks are paid
            </p>

            <div className="mt-8 flex h-56 items-end justify-between gap-2.5 border-b border-[#E5E2DA] dark:border-[#2B2724] pb-3">
              {(report.trend || []).map((bar) => (
                <div
                  key={bar.label}
                  className="group flex flex-1 flex-col items-center gap-2 h-full justify-end"
                >
                  <span className="font-mono text-[10px] font-semibold text-stone-400 opacity-0 group-hover:opacity-100 transition-opacity tabular-nums">
                    ${bar.value}
                  </span>
                  <div
                    style={{ height: `${Math.max(8, bar.pct)}%` }}
                    className={`w-full max-w-[40px] rounded-t-xl transition-all ${
                      bar.pct === 100
                        ? 'bg-[#D95D39] shadow-md shadow-[#D95D39]/25'
                        : 'bg-stone-800 hover:bg-stone-700 dark:bg-stone-300/85 dark:hover:bg-stone-200'
                    }`}
                  />
                </div>
              ))}
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-2.5">
              {(report.trend || []).map((bar) => (
                <span
                  key={bar.label}
                  className={`flex-1 text-center font-mono text-[11px] ${
                    bar.pct === 100
                      ? 'font-bold text-[#D95D39]'
                      : 'text-stone-500 dark:text-stone-400'
                  }`}
                >
                  {bar.label}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E5E2DA] bg-white p-6 shadow-2xs dark:border-[#2B2724] dark:bg-[#1A1816] xl:col-span-5">
            <h2 className="font-display text-base font-bold text-stone-900 dark:text-stone-100">
              Top Selling Dishes Today
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Live database ranking by shift revenue
            </p>

            <div className="mt-5 space-y-4">
              {(report.top_items || []).map((item) => (
                <div key={item.name}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-stone-800 dark:text-stone-200">
                      {item.name}
                    </span>
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs text-stone-400 dark:text-stone-500 tabular-nums">
                        {item.qty_sold} sold
                      </span>
                      <span className="font-mono font-bold text-stone-900 dark:text-stone-100 tabular-nums">
                        {formatCurrency(item.revenue)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#F0EEE8] dark:bg-[#262320]">
                    <div
                      style={{ width: `${Math.round((item.revenue / maxTopRev) * 100)}%` }}
                      className="h-full rounded-full bg-[#D95D39]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E5E2DA] bg-white p-6 shadow-2xs dark:border-[#2B2724] dark:bg-[#1A1816]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-stone-900 dark:text-stone-100">
                Payment Tender Mix
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Completed check payments today
              </p>
            </div>
            <span className="font-mono text-sm font-bold text-stone-900 dark:text-stone-100 tabular-nums">
              {formatCurrency(tenderTotal)} total
            </span>
          </div>

          <div className="mt-4 flex h-3.5 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-[#262320]">
            {tenderEntries.map((t) => (
              <div
                key={t.label}
                style={{ width: `${t.percent}%` }}
                className={`${t.color} h-full`}
              />
            ))}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {tenderEntries.map((t) => (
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
                    {formatCurrency(t.amount)}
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

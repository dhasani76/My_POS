import { useState } from 'react';
import {
  BarChart3,
  Users,
  Calendar,
  Download,
  Printer,
  TrendingUp,
  Clock,
  DollarSign,
  PieChart,
  ChevronRight,
  X,
} from 'lucide-react';
import {
  SALES_REPORTS_BY_PERIOD,
  EMPLOYEE_HOURS_REPORT,
} from '../data/mockBackofficeData';

const PERIODS = [
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'annual', label: 'Annual' },
  { id: 'custom', label: 'Date Range' },
];

const formatCurrency = (val) =>
  `$${val.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

function ItemGroupDonut({ groups, totalSales }) {
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  let accumulated = 0;

  return (
    <div className="relative flex h-44 w-44 shrink-0 items-center justify-center">
      <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
        {groups.map((g) => {
          const dash = (g.pct / 100) * circumference;
          const offset = -accumulated;
          accumulated += dash;
          return (
            <circle
              key={g.id}
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke={g.color}
              strokeWidth="22"
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={offset}
              className={
                g.id === 'drinks'
                  ? 'stroke-stone-800 dark:stroke-stone-300 transition-all duration-300'
                  : 'transition-all duration-300'
              }
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">
          Total Sold
        </span>
        <span className="mt-0.5 font-mono text-sm font-bold text-stone-900 dark:text-stone-100 tabular-nums">
          {totalSales >= 100000
            ? `$${(totalSales / 1000).toFixed(0)}k`
            : formatCurrency(totalSales)}
        </span>
      </div>
    </div>
  );
}

export default function ReportsView() {
  const [reportTab, setReportTab] = useState('sales');
  const [period, setPeriod] = useState('daily');
  const [startDate, setStartDate] = useState('2026-12-01');
  const [endDate, setEndDate] = useState('2026-12-15');
  const [roleFilter, setRoleFilter] = useState('All');
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  const salesData = SALES_REPORTS_BY_PERIOD[period];

  const employeeRows = EMPLOYEE_HOURS_REPORT.map((emp) => {
    const shifts = emp.multiplier[period];
    const regularHours = Number((shifts * emp.baseShiftHours).toFixed(2));
    const overtimeHours =
      period === 'daily'
        ? 0
        : Number((shifts * emp.baseOvertime).toFixed(2));
    const totalHours = Number((regularHours + overtimeHours).toFixed(2));
    const estPay =
      regularHours * emp.hourlyRate + overtimeHours * emp.hourlyRate * 1.5;
    return {
      ...emp,
      shifts,
      regularHours,
      overtimeHours,
      totalHours,
      estPay,
    };
  }).filter((e) => roleFilter === 'All' || e.role === roleFilter);

  const totalWorkedHours = employeeRows.reduce((s, e) => s + e.totalHours, 0);
  const totalRegularHours = employeeRows.reduce((s, e) => s + e.regularHours, 0);
  const totalOvertimeHours = employeeRows.reduce((s, e) => s + e.overtimeHours, 0);
  const totalLaborCost = employeeRows.reduce((s, e) => s + e.estPay, 0);

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      {/* Top Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E2DA] bg-white px-6 py-4 dark:border-[#2B2724] dark:bg-[#1A1816]">
        <div>
          <h1 className="font-display text-xl font-bold text-stone-900 dark:text-stone-100">
            Reports &amp; Analytics
          </h1>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Generate Cibo e Vino sales reports, item group breakdowns, and employee hours logs
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Sub-Tab Switcher: Sales vs Employee Hours */}
          <div className="flex items-center rounded-xl bg-[#F0EEE8] p-1 dark:bg-[#121110]">
            <button
              type="button"
              onClick={() => setReportTab('sales')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                reportTab === 'sales'
                  ? 'bg-white text-stone-900 shadow-xs dark:bg-[#262320] dark:text-stone-100'
                  : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span>Sales Reports</span>
            </button>
            <button
              type="button"
              onClick={() => setReportTab('employees')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                reportTab === 'employees'
                  ? 'bg-white text-stone-900 shadow-xs dark:bg-[#262320] dark:text-stone-100'
                  : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>Employee Hours</span>
            </button>
          </div>

          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100 dark:border-[#2B2724] dark:bg-[#22201D] dark:text-stone-200 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print</span>
          </button>

          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1C1917] px-3.5 py-2 text-xs font-bold text-white hover:bg-stone-800 dark:bg-[#D95D39] dark:hover:bg-[#C24D2B] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </header>

      {/* Timeframe & Date Range Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E2DA] bg-[#FAF9F6] px-6 py-3 dark:border-[#2B2724] dark:bg-[#151412]">
        <div className="flex flex-wrap items-center gap-1.5">
          {PERIODS.map((p) => {
            const active = period === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriod(p.id)}
                className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'border-[#1C1917] bg-[#1C1917] text-white shadow-xs dark:border-[#D95D39] dark:bg-[#D95D39]'
                    : 'border-[#E5E2DA] bg-white text-stone-700 hover:bg-stone-50 dark:border-[#2B2724] dark:bg-[#1A1816] dark:text-stone-300 dark:hover:bg-[#22201D]'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        {/* Specific Date Range Picker */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-xl border border-[#E5E2DA] bg-white px-3 py-1.5 text-xs dark:border-[#2B2724] dark:bg-[#1A1816]">
            <Calendar className="h-3.5 w-3.5 text-stone-400 shrink-0" />
            <input
              type="date"
              aria-label="Start date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPeriod('custom');
              }}
              className="bg-transparent font-mono text-xs font-semibold text-stone-700 focus:outline-none dark:text-stone-200"
            />
            <span className="text-stone-400">to</span>
            <input
              type="date"
              aria-label="End date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPeriod('custom');
              }}
              className="bg-transparent font-mono text-xs font-semibold text-stone-700 focus:outline-none dark:text-stone-200"
            />
          </div>

          <button
            type="button"
            onClick={() => setPeriod('custom')}
            className="rounded-xl bg-[#D95D39] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-[#C24D2B] transition-colors cursor-pointer"
          >
            Generate
          </button>
        </div>
      </div>

      {/* REPORT CONTENT AREA */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {reportTab === 'sales' ? (
          <>
            {/* Active Period Subtitle */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                {period === 'custom'
                  ? `Custom Range • ${startDate} to ${endDate}`
                  : salesData.label}
              </span>
              <span className="text-xs text-stone-400">
                Includes Dine-In, Takeout &amp; Delivery
              </span>
            </div>

            {/* Sales KPI Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  label: 'Gross Sales',
                  value: formatCurrency(salesData.grossSales),
                  delta: salesData.delta,
                  sub: `Net: ${formatCurrency(salesData.netSales)}`,
                },
                {
                  label: 'Total Orders',
                  value: salesData.orders.toLocaleString(),
                  delta: '+6.4%',
                  sub: 'Completed paid checks',
                },
                {
                  label: 'Average Check',
                  value: formatCurrency(salesData.avgCheck),
                  delta: '+$2.40',
                  sub: 'Per guest ticket average',
                },
                {
                  label: 'Collected Gratuity',
                  value: formatCurrency(salesData.tips),
                  delta: '17.3% avg',
                  sub: 'Card + reported cash tips',
                },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-2xl border border-[#E5E2DA] bg-white p-5 shadow-2xs dark:border-[#2B2724] dark:bg-[#1A1816]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                      {kpi.label}
                    </span>
                    <span className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      <TrendingUp className="h-3 w-3 shrink-0" />
                      {kpi.delta}
                    </span>
                  </div>
                  <div className="mt-2 font-mono text-2xl font-bold text-stone-900 dark:text-stone-50 tabular-nums">
                    {kpi.value}
                  </div>
                  <p className="mt-1 text-xs text-stone-400 dark:text-stone-500">
                    {kpi.sub}
                  </p>
                </div>
              ))}
            </div>

            {/* Main Analytics Row: Item Group Breakdown + Sales Trend */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              {/* Item Group Breakdown Report (e.g. Appetizers 20%, Mains 50%, Drinks 20%, Desserts 10%) */}
              <div className="rounded-2xl border border-[#E5E2DA] bg-white p-6 shadow-2xs dark:border-[#2B2724] dark:bg-[#1A1816] xl:col-span-6">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="flex items-center gap-2 font-display text-base font-bold text-stone-900 dark:text-stone-100">
                      <PieChart className="h-4 w-4 text-[#D95D39]" />
                      <span>Item Group Sales Breakdown</span>
                    </h2>
                    <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                      Share of total revenue by menu category
                    </p>
                  </div>
                  <span className="rounded-lg bg-[#FAF9F6] border border-[#E5E2DA] px-2.5 py-1 font-mono text-[11px] font-semibold text-stone-600 dark:bg-[#121110] dark:border-[#2B2724] dark:text-stone-300">
                    100% Mix
                  </span>
                </div>

                {/* Donut + Legend Side-by-Side */}
                <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row">
                  <ItemGroupDonut
                    groups={salesData.groups}
                    totalSales={salesData.grossSales}
                  />

                  <div className="w-full flex-1 space-y-3.5">
                    {salesData.groups.map((g) => (
                      <div key={g.id}>
                        <div className="flex items-center justify-between gap-3 text-xs">
                          <span className="flex items-center gap-2 font-semibold text-stone-800 dark:text-stone-200 min-w-0 truncate">
                            <span
                              className={`h-2.5 w-2.5 shrink-0 rounded-full ${g.dotClass}`}
                            />
                            <span className="truncate">{g.name}</span>
                          </span>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-mono text-stone-500 dark:text-stone-400 tabular-nums">
                              {formatCurrency(g.revenue)}
                            </span>
                            <span className="w-9 text-right font-mono font-bold text-stone-900 dark:text-stone-100 tabular-nums">
                              {g.pct}%
                            </span>
                          </div>
                        </div>
                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#F0EEE8] dark:bg-[#262320]">
                          <div
                            style={{ width: `${g.pct}%` }}
                            className={`h-full rounded-full ${g.dotClass}`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Compact Breakdown Table */}
                <div className="mt-6 overflow-hidden rounded-xl border border-[#F0EEE8] dark:border-[#262320]">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-[#FAF9F6] text-[10px] font-semibold uppercase tracking-wider text-stone-500 dark:bg-[#151412] dark:text-stone-400">
                        <th className="px-3.5 py-2.5">Item Group</th>
                        <th className="px-3 py-2.5 text-right">Qty Sold</th>
                        <th className="px-3 py-2.5 text-right">Revenue</th>
                        <th className="px-3.5 py-2.5 text-right">% Share</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0EEE8] dark:divide-[#262320]">
                      {salesData.groups.map((g) => (
                        <tr key={g.id}>
                          <td className="px-3.5 py-2 font-semibold text-stone-800 dark:text-stone-200">
                            {g.name}
                          </td>
                          <td className="px-3 py-2 text-right font-mono text-stone-600 dark:text-stone-400 tabular-nums">
                            {g.itemsSold.toLocaleString()}
                          </td>
                          <td className="px-3 py-2 text-right font-mono font-semibold text-stone-900 dark:text-stone-100 tabular-nums">
                            {formatCurrency(g.revenue)}
                          </td>
                          <td className="px-3.5 py-2 text-right font-mono font-bold text-[#D95D39] tabular-nums">
                            {g.pct}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Sales Trend Chart */}
              <div className="flex flex-col justify-between rounded-2xl border border-[#E5E2DA] bg-white p-6 shadow-2xs dark:border-[#2B2724] dark:bg-[#1A1816] xl:col-span-6">
                <div>
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-display text-base font-bold text-stone-900 dark:text-stone-100">
                        {salesData.trendTitle}
                      </h2>
                      <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                        Hover any bar to inspect exact period revenue
                      </p>
                    </div>
                  </div>

                  <div className="mt-8 flex h-60 items-end justify-between gap-2 border-b border-[#E5E2DA] dark:border-[#2B2724] pb-3">
                    {salesData.trend.map((bar) => (
                      <div
                        key={bar.label}
                        className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                      >
                        <span className="font-mono text-[10px] font-semibold text-stone-400 opacity-0 group-hover:opacity-100 transition-opacity tabular-nums">
                          {bar.value >= 10000
                            ? `$${(bar.value / 1000).toFixed(0)}k`
                            : `$${bar.value}`}
                        </span>
                        <div
                          style={{ height: `${bar.pct}%` }}
                          className={`w-full max-w-[36px] rounded-t-xl transition-all ${
                            bar.pct === 100
                              ? 'bg-[#D95D39] shadow-md shadow-[#D95D39]/25'
                              : 'bg-stone-800 hover:bg-stone-700 dark:bg-stone-300/85 dark:hover:bg-stone-200'
                          }`}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    {salesData.trend.map((bar) => (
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

                {/* Channel Summary Footer */}
                <div className="mt-6 grid grid-cols-3 gap-3 border-t border-[#F0EEE8] dark:border-[#262320] pt-4">
                  {[
                    { label: 'Dine-In', share: '76%', tone: 'text-stone-900 dark:text-stone-100' },
                    { label: 'Takeout', share: '15%', tone: 'text-stone-900 dark:text-stone-100' },
                    { label: 'Delivery', share: '9%', tone: 'text-stone-900 dark:text-stone-100' },
                  ].map((ch) => (
                    <div
                      key={ch.label}
                      className="rounded-xl border border-[#F0EEE8] bg-[#FAF9F6] px-3 py-2.5 dark:border-[#2B2724] dark:bg-[#121110]"
                    >
                      <div className="text-[11px] font-medium text-stone-500 dark:text-stone-400">
                        {ch.label}
                      </div>
                      <div className={`mt-0.5 font-mono text-base font-bold ${ch.tone}`}>
                        {ch.share}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : (
          /* EMPLOYEE HOURS REPORT TAB */
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                Employee Timecard Summary •{' '}
                {period === 'custom'
                  ? `${startDate} to ${endDate}`
                  : salesData.label.split('•')[1]?.trim() || period}
              </span>

              <div className="flex flex-wrap items-center gap-1.5">
                {['All', 'Manager', 'Lead Server', 'Server', 'Bartender', 'Kitchen / KDS'].map(
                  (r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRoleFilter(r)}
                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                        roleFilter === r
                          ? 'border-[#1C1917] bg-[#1C1917] text-white dark:border-[#D95D39] dark:bg-[#D95D39]'
                          : 'border-[#E5E2DA] bg-white text-stone-600 hover:bg-stone-50 dark:border-[#2B2724] dark:bg-[#1A1816] dark:text-stone-300'
                      }`}
                    >
                      {r}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Labor KPI Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  label: 'Total Hours Worked',
                  value: `${totalWorkedHours.toFixed(1)} hrs`,
                  icon: Clock,
                  sub: `${employeeRows.length} employees included`,
                },
                {
                  label: 'Regular Hours',
                  value: `${totalRegularHours.toFixed(1)} hrs`,
                  icon: Clock,
                  sub: 'Standard scheduled time',
                },
                {
                  label: 'Overtime Hours',
                  value: `${totalOvertimeHours.toFixed(1)} hrs`,
                  icon: TrendingUp,
                  sub: '1.5× overtime rate',
                },
                {
                  label: 'Estimated Labor Cost',
                  value: formatCurrency(totalLaborCost),
                  icon: DollarSign,
                  sub: 'Excludes guest tips',
                },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-[#E5E2DA] bg-white p-5 shadow-2xs dark:border-[#2B2724] dark:bg-[#1A1816]"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-stone-500 dark:text-stone-400">
                      <span>{stat.label}</span>
                      <Icon className="h-4 w-4 text-stone-400" />
                    </div>
                    <div className="mt-2 font-mono text-2xl font-bold text-stone-900 dark:text-stone-50 tabular-nums">
                      {stat.value}
                    </div>
                    <p className="mt-1 text-xs text-stone-400 dark:text-stone-500">
                      {stat.sub}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Employee Hours Worked Table */}
            <div className="overflow-x-auto rounded-2xl border border-[#E5E2DA] bg-white shadow-2xs dark:border-[#2B2724] dark:bg-[#1A1816]">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5E2DA] bg-[#FAF9F6] text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:border-[#2B2724] dark:bg-[#151412] dark:text-stone-400">
                    <th className="px-5 py-3.5">Employee</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Role</th>
                    <th className="px-4 py-3.5 text-right whitespace-nowrap">Shifts</th>
                    <th className="px-4 py-3.5 text-right whitespace-nowrap">Regular Hrs</th>
                    <th className="px-4 py-3.5 text-right whitespace-nowrap">Overtime</th>
                    <th className="px-4 py-3.5 text-right whitespace-nowrap">Total Hours</th>
                    <th className="px-4 py-3.5 text-right whitespace-nowrap">Est. Gross Pay</th>
                    <th className="px-5 py-3.5 text-right whitespace-nowrap">Timecard</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EEE8] dark:divide-[#262320]">
                  {employeeRows.map((emp) => (
                    <tr
                      key={emp.id}
                      className="hover:bg-[#FAF9F6] dark:hover:bg-[#201E1B] transition-colors"
                    >
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${emp.avatarTone}`}
                          >
                            {emp.initials}
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                              {emp.name}
                            </div>
                            <div className="font-mono text-[11px] text-stone-400">
                              ${emp.hourlyRate.toFixed(2)}/hr
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="rounded-lg bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-700 dark:bg-[#262320] dark:text-stone-300">
                          {emp.role}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-sm text-stone-700 dark:text-stone-300 tabular-nums">
                        {emp.shifts}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-sm text-stone-700 dark:text-stone-300 tabular-nums">
                        {emp.regularHours.toFixed(2)}h
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        {emp.overtimeHours > 0 ? (
                          <span className="rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 font-mono text-xs font-bold text-amber-800 dark:bg-amber-950/60 dark:border-amber-800/70 dark:text-amber-300 tabular-nums">
                            +{emp.overtimeHours.toFixed(2)}h
                          </span>
                        ) : (
                          <span className="font-mono text-stone-400">0.00h</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-sm font-bold text-stone-900 dark:text-stone-100 tabular-nums">
                        {emp.totalHours.toFixed(2)}h
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-sm font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                        {formatCurrency(emp.estPay)}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedEmployee(emp)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:border-[#D95D39] hover:text-[#D95D39] dark:border-[#2B2724] dark:bg-[#151412] dark:text-stone-300 cursor-pointer"
                        >
                          <span>Shifts</span>
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Shift Timecard Detail Modal */}
      {selectedEmployee && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/55 p-4 backdrop-blur-[2px]"
          onClick={() => setSelectedEmployee(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Shift log for ${selectedEmployee.name}`}
            className="w-full max-w-xl overflow-hidden rounded-3xl border border-[#E5E2DA] bg-white shadow-2xl dark:border-[#2B2724] dark:bg-[#1A1816]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E5E2DA] bg-[#FAF9F6] px-6 py-4 dark:border-[#2B2724] dark:bg-[#151412]">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl text-xs font-bold ${selectedEmployee.avatarTone}`}
                >
                  {selectedEmployee.initials}
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-stone-900 dark:text-stone-100">
                    {selectedEmployee.name} — Shift Log
                  </h2>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    {selectedEmployee.role} • {selectedEmployee.totalHours.toFixed(2)} total hrs in selected period
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setSelectedEmployee(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E2DA] text-stone-500 hover:bg-stone-100 dark:border-[#2B2724] dark:text-stone-400 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6">
              <div className="overflow-hidden rounded-xl border border-[#E5E2DA] dark:border-[#2B2724]">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-[#FAF9F6] text-[10px] font-semibold uppercase tracking-wider text-stone-500 dark:bg-[#151412] dark:text-stone-400">
                      <th className="px-4 py-2.5">Date</th>
                      <th className="px-3 py-2.5">Clock In</th>
                      <th className="px-3 py-2.5">Clock Out</th>
                      <th className="px-3 py-2.5 text-right">Break</th>
                      <th className="px-4 py-2.5 text-right">Net Hours</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0EEE8] dark:divide-[#262320]">
                    {selectedEmployee.shiftsLog.map((s) => (
                      <tr key={s.date}>
                        <td className="px-4 py-2.5 font-semibold text-stone-800 dark:text-stone-200">
                          {s.date}
                        </td>
                        <td className="px-3 py-2.5 font-mono text-stone-600 dark:text-stone-400">
                          {s.clockIn}
                        </td>
                        <td className="px-3 py-2.5 font-mono text-stone-600 dark:text-stone-400">
                          {s.clockOut}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono text-stone-500">
                          {s.breakMin}m
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono font-bold text-stone-900 dark:text-stone-100">
                          {s.netHours.toFixed(2)}h
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex justify-end border-t border-[#E5E2DA] bg-[#FAF9F6] px-6 py-3.5 dark:border-[#2B2724] dark:bg-[#151412]">
              <button
                type="button"
                onClick={() => setSelectedEmployee(null)}
                className="rounded-xl bg-[#1C1917] px-4 py-2 text-xs font-bold text-white hover:bg-stone-800 dark:bg-[#D95D39] dark:hover:bg-[#C24D2B] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

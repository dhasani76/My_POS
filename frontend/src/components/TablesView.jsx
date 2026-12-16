import { useState, useEffect } from 'react';
import {
  Users,
  Clock,
  Receipt,
  ArrowRight,
  Sparkles,
  CalendarClock,
  CheckCircle2,
} from 'lucide-react';

const STATUS_META = {
  available: {
    label: 'Available',
    dot: 'bg-emerald-500',
    card: 'border-emerald-200 bg-white hover:border-emerald-400 dark:border-emerald-900/80 dark:bg-[#1A1816] dark:hover:border-emerald-600',
    pill: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70',
  },
  occupied: {
    label: 'Occupied',
    dot: 'bg-[#D95D39]',
    card: 'border-[#D95D39]/50 bg-[#FDF0EC]/55 hover:border-[#D95D39] dark:border-[#D95D39]/55 dark:bg-[#2A1914]/80 dark:hover:border-[#E87350]',
    pill: 'bg-[#FDF0EC] text-[#B54220] border-[#D95D39]/30 dark:bg-[#D95D39]/20 dark:text-[#F89C7F] dark:border-[#D95D39]/40',
  },
  'bill-requested': {
    label: 'Check Requested',
    shortLabel: 'Check Due',
    dot: 'bg-amber-500',
    card: 'border-amber-300 bg-amber-50/75 hover:border-amber-500 dark:border-amber-700/70 dark:bg-amber-950/35 dark:hover:border-amber-500',
    pill: 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-700/70',
  },
  reserved: {
    label: 'Reserved',
    dot: 'bg-indigo-500',
    card: 'border-indigo-200 bg-indigo-50/55 hover:border-indigo-400 dark:border-indigo-800/70 dark:bg-indigo-950/30 dark:hover:border-indigo-500',
    pill: 'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-950/70 dark:text-indigo-300 dark:border-indigo-800/70',
  },
  dirty: {
    label: 'Needs Bus',
    dot: 'bg-stone-400',
    card: 'border-stone-300 border-dashed bg-stone-100/80 hover:border-stone-400 dark:border-stone-700 dark:bg-[#1E1C1A] dark:hover:border-stone-500',
    pill: 'bg-stone-200 text-stone-700 border-stone-300 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700',
  },
};

function formatElapsed(seatedAt) {
  if (!seatedAt) return null;
  const mins = Math.max(1, Math.floor((Date.now() - new Date(seatedAt).getTime()) / 60000));
  if (mins >= 60) return `${Math.floor(mins / 60)}h ${mins % 60}m`;
  return `${mins}m`;
}

export default function TablesView({
  floors,
  onSelectTableForRegister,
  onUpdateTableStatus,
}) {
  const [floorId, setFloorId] = useState(floors[0]?.id || null);
  const [selectedTableId, setSelectedTableId] = useState(null);

  useEffect(() => {
    if (!floorId && floors.length > 0) {
      setFloorId(floors[0].id);
    }
  }, [floors, floorId]);

  const currentFloor = floors.find((f) => f.id === floorId) || floors[0];
  const zoneTables = currentFloor?.tables || [];
  const allTables = floors.flatMap((f) => f.tables || []);

  const selectedTable =
    allTables.find((t) => t.id === selectedTableId) || zoneTables[0] || null;
  const selectedMeta = selectedTable
    ? STATUS_META[selectedTable.status] || STATUS_META.available
    : STATUS_META.available;

  const totalSeats = allTables.reduce((s, t) => s + t.seats, 0);
  const activeGuests = allTables.reduce((s, t) => s + (t.guests || 0), 0);

  return (
    <div className="flex h-full min-h-0 flex-1 overflow-hidden">
      {/* Main Floor Plan Area */}
      <section className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E2DA] bg-white px-6 py-4 dark:border-[#2B2724] dark:bg-[#1A1816]">
          <div>
            <h1 className="font-display text-xl font-bold text-stone-900 dark:text-stone-100">
              Dining Room Floor Plan
            </h1>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Cibo e Vino • Live Service • {activeGuests} of {totalSeats} seats active
            </p>
          </div>

          <div className="flex items-center rounded-xl bg-[#F0EEE8] p-1 dark:bg-[#121110]">
            {floors.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setFloorId(f.id);
                  if (f.tables?.[0]) setSelectedTableId(f.tables[0].id);
                }}
                className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  currentFloor?.id === f.id
                    ? 'bg-white text-stone-900 shadow-xs dark:bg-[#262320] dark:text-stone-100'
                    : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
                }`}
              >
                <span>{f.name}</span>
                <span className="font-mono text-[11px] text-stone-400 dark:text-stone-500">
                  {f.table_count}
                </span>
              </button>
            ))}
          </div>
        </header>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E2DA] bg-[#FAF9F6] px-6 py-2.5 text-xs dark:border-[#2B2724] dark:bg-[#151412]">
          <div className="flex flex-wrap items-center gap-4">
            {Object.entries(STATUS_META).map(([key, meta]) => (
              <div
                key={key}
                className="flex items-center gap-1.5 text-stone-600 dark:text-stone-300"
              >
                <span className={`h-2.5 w-2.5 rounded-full ${meta.dot}`} />
                <span className="font-medium">{meta.label}</span>
              </div>
            ))}
          </div>
          <span className="text-stone-500 dark:text-stone-400 font-medium">
            Synced live with Back Office Floor Builder
          </span>
        </div>

        {/* Spatial Floor Canvas */}
        <div className="floor-grid-bg flex-1 overflow-y-auto p-6">
          <div className="mx-auto grid max-w-5xl grid-cols-2 gap-5 md:grid-cols-3 xl:grid-cols-4">
            {zoneTables.map((table) => {
              const meta = STATUS_META[table.status] || STATUS_META.available;
              const isSelected = selectedTable?.id === table.id;
              const isWide = table.shape === 'rect' || table.shape === 'booth';
              const spanClass = isWide ? 'col-span-2' : 'col-span-1';
              const shapeClass =
                table.shape === 'round'
                  ? 'rounded-full w-full max-w-[162px] aspect-square mx-auto'
                  : table.shape === 'booth'
                  ? 'rounded-3xl min-h-[150px]'
                  : 'rounded-2xl min-h-[150px]';
              const elapsed = formatElapsed(table.seated_at);

              return (
                <button
                  key={table.id}
                  type="button"
                  onClick={() => setSelectedTableId(table.id)}
                  className={`relative flex flex-col items-center justify-between p-4 border-2 transition-all cursor-pointer ${spanClass} ${shapeClass} ${meta.card} ${
                    isSelected
                      ? 'ring-4 ring-[#D95D39]/25 shadow-lg scale-[1.01]'
                      : 'shadow-xs hover:shadow-md'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1 px-1">
                    <span className="font-display text-sm font-bold text-stone-900 dark:text-stone-100">
                      {table.code}
                    </span>
                    {table.server_initials ? (
                      <span className="rounded-md bg-stone-900/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-stone-700 dark:bg-white/10 dark:text-stone-200">
                        {table.server_initials}
                      </span>
                    ) : (
                      <span className={`h-2.5 w-2.5 rounded-full ${meta.dot}`} />
                    )}
                  </div>

                  <div className="my-1 flex flex-col items-center text-center">
                    {table.active_check_total != null ? (
                      <span className="font-mono text-lg font-bold text-stone-900 dark:text-stone-50 tabular-nums">
                        ${table.active_check_total.toFixed(2)}
                      </span>
                    ) : table.reserved_for ? (
                      <span className="text-xs font-semibold text-indigo-800 dark:text-indigo-300">
                        {table.reserved_for}
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                        {meta.label}
                      </span>
                    )}

                    <div className="mt-1 flex items-center gap-2 text-[11px] font-medium text-stone-500 dark:text-stone-400">
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {table.guests}/{table.seats}
                      </span>
                      {elapsed && (
                        <span className="inline-flex items-center gap-0.5 tabular-nums">
                          <Clock className="h-3 w-3" />
                          {elapsed}
                        </span>
                      )}
                    </div>
                  </div>

                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap ${meta.pill}`}
                  >
                    {meta.shortLabel || meta.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Right Table Inspector Panel */}
      {selectedTable && (
        <aside className="flex h-full w-[340px] xl:w-[370px] shrink-0 flex-col justify-between border-l border-[#E5E2DA] bg-white p-6 dark:border-[#2B2724] dark:bg-[#1A1816]">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-400 dark:text-stone-500">
                Table Details
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${selectedMeta.pill}`}
              >
                {selectedMeta.label}
              </span>
            </div>

            <h2 className="mt-2 font-display text-2xl font-bold text-stone-900 dark:text-stone-100">
              {selectedTable.code}
            </h2>
            <p className="text-sm text-stone-500 dark:text-stone-400">
              {selectedTable.floor_name} • {selectedTable.seats}-Top ({selectedTable.shape})
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-[#E5E2DA] bg-[#FAF9F6] p-3.5 dark:border-[#2B2724] dark:bg-[#121110]">
                <div className="flex items-center gap-1.5 text-xs font-medium text-stone-500 dark:text-stone-400">
                  <Users className="h-3.5 w-3.5" />
                  Seated Guests
                </div>
                <div className="mt-1 font-mono text-xl font-bold text-stone-900 dark:text-stone-100 tabular-nums">
                  {selectedTable.guests} / {selectedTable.seats}
                </div>
              </div>

              <div className="rounded-2xl border border-[#E5E2DA] bg-[#FAF9F6] p-3.5 dark:border-[#2B2724] dark:bg-[#121110]">
                <div className="flex items-center gap-1.5 text-xs font-medium text-stone-500 dark:text-stone-400">
                  <Clock className="h-3.5 w-3.5" />
                  Elapsed
                </div>
                <div className="mt-1 font-mono text-xl font-bold text-stone-900 dark:text-stone-100 tabular-nums">
                  {formatElapsed(selectedTable.seated_at) || '—'}
                </div>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-[#E5E2DA] bg-white p-4 dark:border-[#2B2724] dark:bg-[#151412]">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  <Receipt className="h-3.5 w-3.5" />
                  Current Check
                </span>
                {selectedTable.server_initials && (
                  <span className="text-xs font-semibold text-stone-600 dark:text-stone-300">
                    Server {selectedTable.server_initials}
                  </span>
                )}
              </div>

              {selectedTable.active_check_total != null ? (
                <div className="mt-3">
                  <div className="font-mono text-3xl font-bold text-stone-900 dark:text-stone-50 tabular-nums">
                    ${selectedTable.active_check_total.toFixed(2)}
                  </div>
                  <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                    Active check linked to this table
                  </p>
                </div>
              ) : selectedTable.status === 'reserved' ? (
                <div className="mt-3 flex items-start gap-2.5 text-sm text-indigo-800 dark:text-indigo-300">
                  <CalendarClock className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    <div className="font-semibold">
                      {selectedTable.reserved_for || 'Reserved Party'}
                    </div>
                    <p className="text-xs text-indigo-600 dark:text-indigo-400">
                      Confirmed reservation
                    </p>
                  </div>
                </div>
              ) : (
                <div className="mt-3 flex items-center gap-2 text-sm text-stone-500 dark:text-stone-400">
                  <Sparkles className="h-4 w-4 text-emerald-500" />
                  <span>
                    {selectedTable.status === 'dirty'
                      ? 'Awaiting bussing & reset'
                      : 'Ready to seat walk-in guests'}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2.5 pt-4 border-t border-[#E5E2DA] dark:border-[#2B2724]">
            <button
              type="button"
              onClick={() => onSelectTableForRegister(selectedTable)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D95D39] py-3.5 text-sm font-bold text-white shadow-md shadow-[#D95D39]/25 hover:bg-[#C24D2B] transition-colors cursor-pointer"
            >
              <span>
                {selectedTable.active_order_id
                  ? 'Open Order in Register'
                  : 'Seat & Start Order'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onUpdateTableStatus(selectedTable.id, 'available')}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] py-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 dark:border-[#2B2724] dark:bg-[#201E1B] dark:text-stone-300 dark:hover:bg-[#2A2724] cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                Mark Clean
              </button>
              <button
                type="button"
                onClick={() => onUpdateTableStatus(selectedTable.id, 'bill-requested')}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] py-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 dark:border-[#2B2724] dark:bg-[#201E1B] dark:text-stone-300 dark:hover:bg-[#2A2724] cursor-pointer"
              >
                <Receipt className="h-3.5 w-3.5" />
                Print Check
              </button>
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}

import { useState } from 'react';
import {
  Clock,
  Flame,
  CheckCircle2,
  AlertTriangle,
  Circle,
  ChefHat,
} from 'lucide-react';

const STATIONS = ['All Stations', 'Hot Line', 'Grill & Oven', 'Wood Oven', 'Garde Manger', 'Bar'];

const URGENCY_HEADER = {
  late: 'bg-rose-600 text-white',
  warning: 'bg-amber-500 text-stone-950',
  normal: 'bg-[#1C1917] text-white dark:bg-[#292522]',
};

export default function KitchenView({ tickets, onToggleItem, onBumpTicket }) {
  const [station, setStation] = useState('All Stations');

  const filtered = tickets.filter(
    (t) =>
      station === 'All Stations' ||
      t.station === station ||
      t.items.some((i) => i.station === station)
  );

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E2DA] bg-white px-6 py-4 dark:border-[#2B2724] dark:bg-[#1A1816]">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1C1917] text-white dark:bg-[#292522]">
            <ChefHat className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-stone-900 dark:text-stone-100">
              Kitchen Display System (KDS)
            </h1>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Cibo e Vino Cucina • {tickets.length} Active Tickets • Live WebSocket Sync
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto rounded-xl bg-[#F0EEE8] p-1 dark:bg-[#121110]">
          {STATIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStation(s)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                station === s
                  ? 'bg-white text-stone-900 shadow-xs dark:bg-[#262320] dark:text-stone-100'
                  : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6">
        {filtered.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center rounded-3xl border border-dashed border-[#D6D3CB] dark:border-[#2B2724] text-center">
            <CheckCircle2 className="h-10 w-10 text-emerald-500" />
            <h2 className="mt-3 font-display text-lg font-bold text-stone-900 dark:text-stone-100">
              All caught up!
            </h2>
            <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
              No pending tickets in {station}. Fire an order from Register to see it appear live here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            {filtered.map((ticket) => (
              <div
                key={ticket.order_id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E5E2DA] bg-white shadow-sm dark:border-[#2B2724] dark:bg-[#1A1816]"
              >
                <div>
                  <div className={`px-4 py-3 ${URGENCY_HEADER[ticket.urgency] || URGENCY_HEADER.normal}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-base font-bold">
                          {ticket.order_number}
                        </span>
                        {ticket.rush && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-white/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                            <Flame className="h-3 w-3" />
                            Rush
                          </span>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 font-mono text-sm font-bold tabular-nums">
                        <Clock className="h-3.5 w-3.5" />
                        {ticket.elapsed_minutes}m
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-xs opacity-90">
                      <span className="font-semibold truncate pr-2">
                        {ticket.destination}
                      </span>
                      <span className="shrink-0">{ticket.station}</span>
                    </div>
                  </div>

                  <div className="divide-y divide-[#F0EEE8] dark:divide-[#262320] px-4 py-2">
                    {ticket.items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onToggleItem(item.id)}
                        className={`w-full py-3 text-left transition-opacity cursor-pointer ${
                          item.done ? 'opacity-50' : ''
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          {item.done ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                          ) : (
                            <Circle className="mt-0.5 h-4 w-4 shrink-0 text-stone-300 dark:text-stone-600" />
                          )}
                          <div className="flex-1">
                            <div className="flex items-baseline gap-2">
                              <span className="font-mono text-sm font-bold text-[#D95D39]">
                                {item.qty}×
                              </span>
                              <span
                                className={`text-sm font-bold text-stone-900 dark:text-stone-100 ${
                                  item.done ? 'line-through' : ''
                                }`}
                              >
                                {item.name}
                              </span>
                            </div>

                            {item.mods.length > 0 && (
                              <div className="mt-1.5 space-y-1">
                                {item.mods.map((mod) => {
                                  const isAllergy = mod.toLowerCase().includes('allerg');
                                  return (
                                    <div
                                      key={mod}
                                      className={`text-xs font-medium ${
                                        isAllergy
                                          ? 'inline-flex items-center gap-1 rounded-md bg-rose-100 px-2 py-0.5 font-bold text-rose-800 dark:bg-rose-950/70 dark:text-rose-300'
                                          : 'text-stone-500 dark:text-stone-400 pl-2 border-l-2 border-stone-200 dark:border-stone-700'
                                      }`}
                                    >
                                      {isAllergy && (
                                        <AlertTriangle className="h-3 w-3 shrink-0" />
                                      )}
                                      <span>{mod}</span>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-[#E5E2DA] bg-[#FAF9F6] p-3 dark:border-[#2B2724] dark:bg-[#151412]">
                  <button
                    type="button"
                    onClick={() => onBumpTicket(ticket.order_id)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-emerald-700 dark:bg-[#292623] dark:hover:bg-emerald-700 transition-colors cursor-pointer"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Bump Ticket</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

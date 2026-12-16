import { useState } from 'react';
import {
  Clock,
  Utensils,
  ShoppingBag,
  Bike,
  ArrowUpRight,
  Search,
} from 'lucide-react';

const CHANNEL_FILTERS = ['All', 'Dine-In', 'Takeout', 'Delivery'];

const STATUS_DISPLAY = {
  open: {
    label: 'Open',
    cls: 'bg-[#FDF0EC] text-[#B54220] border-[#D95D39]/30 dark:bg-[#D95D39]/20 dark:text-[#F89C7F] dark:border-[#D95D39]/40',
  },
  preparing: {
    label: 'Preparing',
    cls: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70',
  },
  ready: {
    label: 'Ready',
    cls: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70',
  },
  check_printed: {
    label: 'Check Printed',
    cls: 'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/70',
  },
  served: {
    label: 'Served',
    cls: 'bg-stone-100 text-stone-700 border-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700',
  },
};

const CHANNEL_ICON = {
  'Dine-In': Utensils,
  Takeout: ShoppingBag,
  Delivery: Bike,
};

function elapsedLabel(iso) {
  if (!iso) return '1m';
  const mins = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  return mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`;
}

export default function OrdersView({ orders, onOpenOrder }) {
  const [channel, setChannel] = useState('All');
  const [query, setQuery] = useState('');

  const filtered = orders.filter((o) => {
    const matchChannel = channel === 'All' || o.channel === channel;
    const matchQuery =
      !query.trim() ||
      o.order_number.toLowerCase().includes(query.toLowerCase()) ||
      o.destination_label.toLowerCase().includes(query.toLowerCase()) ||
      o.customer_name.toLowerCase().includes(query.toLowerCase());
    return matchChannel && matchQuery;
  });

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E2DA] bg-white px-6 py-4 dark:border-[#2B2724] dark:bg-[#1A1816]">
        <div>
          <h1 className="font-display text-xl font-bold text-stone-900 dark:text-stone-100">
            Active Orders Queue
          </h1>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Cibo e Vino • {orders.length} live open checks across dine-in, takeout &amp; delivery
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative hidden sm:block">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find order # or guest..."
              className="w-56 rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] py-2 pr-3 pl-9 text-xs text-stone-800 placeholder:text-stone-400 focus:border-[#D95D39] focus:bg-white focus:outline-none dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100 dark:placeholder:text-stone-500"
            />
          </div>

          <div className="flex items-center rounded-xl bg-[#F0EEE8] p-1 dark:bg-[#121110]">
            {CHANNEL_FILTERS.map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => setChannel(ch)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  channel === ch
                    ? 'bg-white text-stone-900 shadow-xs dark:bg-[#262320] dark:text-stone-100'
                    : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
                }`}
              >
                {ch}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((order) => {
            const Icon = CHANNEL_ICON[order.channel] || Utensils;
            const statusBadge = STATUS_DISPLAY[order.status] || STATUS_DISPLAY.open;
            const itemCount = order.items.reduce((s, i) => s + i.qty, 0);
            return (
              <div
                key={order.id}
                className="flex flex-col justify-between rounded-2xl border border-[#E5E2DA] bg-white p-5 shadow-2xs hover:border-stone-300 hover:shadow-md dark:border-[#2B2724] dark:bg-[#1A1816] dark:hover:border-[#3F3A35] transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FAF9F6] border border-[#E5E2DA] text-stone-700 dark:bg-[#22201D] dark:border-[#2F2B28] dark:text-stone-200">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-bold text-stone-900 dark:text-stone-100">
                            {order.order_number}
                          </span>
                          <span className="text-xs font-medium text-stone-400 dark:text-stone-500">
                            • {order.channel}
                          </span>
                        </div>
                        <h3 className="font-display text-sm font-bold text-stone-900 dark:text-stone-100">
                          {order.destination_label}
                        </h3>
                      </div>
                    </div>

                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${statusBadge.cls}`}
                    >
                      {statusBadge.label}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between rounded-xl bg-[#FAF9F6] px-3 py-2 text-xs text-stone-600 dark:bg-[#121110] dark:text-stone-400">
                    <span>
                      {order.customer_name} • {order.server_name || 'Front'}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono font-semibold text-stone-700 dark:text-stone-200 tabular-nums">
                      <Clock className="h-3 w-3 text-stone-400" />
                      {elapsedLabel(order.opened_at)}
                    </span>
                  </div>

                  <ul className="mt-3.5 space-y-1.5 text-xs text-stone-600 dark:text-stone-300">
                    {order.items.slice(0, 4).map((line) => (
                      <li key={line.id} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-stone-300 dark:bg-stone-600 shrink-0" />
                        <span className="truncate">
                          {line.qty}× {line.name}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#F0EEE8] dark:border-[#262320] pt-3.5">
                  <div>
                    <span className="text-[11px] text-stone-400 dark:text-stone-500">
                      {itemCount} items
                    </span>
                    <div className="font-mono text-lg font-bold text-stone-900 dark:text-stone-50 tabular-nums">
                      ${order.total.toFixed(2)}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenOrder(order.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2 text-xs font-semibold text-stone-800 hover:border-[#D95D39] hover:bg-[#FDF0EC] hover:text-[#B54220] dark:border-[#2B2724] dark:bg-[#201E1B] dark:text-stone-200 dark:hover:border-[#D95D39] dark:hover:bg-[#D95D39]/20 dark:hover:text-[#F89C7F] transition-colors cursor-pointer"
                  >
                    <span>Open Check</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

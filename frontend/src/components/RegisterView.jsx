import { useState } from 'react';
import {
  Search,
  Users,
  Clock,
  Flame,
  Plus,
  Minus,
  Percent,
  StickyNote,
  Split,
  Trash2,
  Send,
  CreditCard,
  Sparkles,
  AlertCircle,
  Check,
  ChevronDown,
  MoreHorizontal,
} from 'lucide-react';
import { CATEGORIES, MENU_ITEMS, SAMPLE_TICKET } from '../data/mockData';
import ModifierModal from './ModifierModal';
import CheckoutModal from './CheckoutModal';

const MODES = ['Dine-In', 'Takeout', 'Delivery'];

const TAG_STYLES = {
  V: 'bg-emerald-100/90 text-emerald-800 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800/70',
  GF: 'bg-amber-100/90 text-amber-800 border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800/70',
  Spicy: 'bg-rose-100/90 text-rose-800 border-rose-200 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-800/70',
};

export default function RegisterView({ onGoToTables, currentStaff }) {
  const [orderMode, setOrderMode] = useState('Dine-In');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewItem, setPreviewItem] = useState(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const filteredItems = MENU_ITEMS.filter((item) => {
    const matchesCat =
      selectedCategory === 'all' ||
      (selectedCategory === 'popular' && item.popular) ||
      item.category === selectedCategory;
    const matchesQuery =
      !searchQuery.trim() ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesQuery;
  });

  const subtotal = SAMPLE_TICKET.items.reduce(
    (sum, line) => sum + (line.unitPrice + line.extraPrice) * line.qty,
    0
  );
  const tax = subtotal * 0.0825;
  const total = subtotal + tax;

  return (
    <div className="flex h-full min-h-0 flex-1 overflow-hidden">
      {/* LEFT / CENTER: MENU & REGISTER WORKSPACE */}
      <section className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top Utility Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E2DA] bg-white px-6 py-3.5 dark:border-[#2B2724] dark:bg-[#1A1816]">
          {/* Dining Mode Segmented Toggle */}
          <div className="flex items-center gap-3">
            <div className="flex items-center rounded-xl bg-[#F0EEE8] p-1 dark:bg-[#121110]">
              {MODES.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setOrderMode(mode)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                    orderMode === mode
                      ? 'bg-white text-stone-900 shadow-xs dark:bg-[#262320] dark:text-stone-100'
                      : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onGoToTables}
              className="hidden sm:flex items-center gap-2 rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-stone-700 hover:border-stone-300 hover:bg-stone-100 dark:border-[#2B2724] dark:bg-[#22201D] dark:text-stone-200 dark:hover:bg-[#2B2825] transition-colors cursor-pointer"
            >
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              <span>Table 04</span>
              <span className="text-stone-400 dark:text-stone-500">•</span>
              <Users className="h-3.5 w-3.5 text-stone-500 dark:text-stone-400" />
              <span>3</span>
              <ChevronDown className="h-3.5 w-3.5 text-stone-400" />
            </button>
          </div>

          {/* Search & Kitchen Health */}
          <div className="flex flex-1 items-center justify-end gap-3 max-w-md">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search dishes, wines, or SKU..."
                className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] py-2 pr-3.5 pl-10 text-sm text-stone-800 placeholder:text-stone-400 focus:border-[#D95D39] focus:bg-white focus:outline-none dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:bg-[#1A1816]"
              />
            </div>

            <div className="hidden lg:flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200/80 px-3 py-2 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/50 dark:border-emerald-800/60 dark:text-emerald-300 shrink-0">
              <Clock className="h-3.5 w-3.5" />
              <span className="tabular-nums">Kitchen 11m</span>
            </div>
          </div>
        </header>

        {/* Category Filter Strip */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#E5E2DA] bg-[#FAF9F6]/80 px-6 py-3 dark:border-[#2B2724] dark:bg-[#151412] shrink-0">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer border ${
                  active
                    ? 'border-[#1C1917] bg-[#1C1917] text-white shadow-xs dark:border-[#D95D39] dark:bg-[#D95D39]'
                    : 'border-[#E5E2DA] bg-white text-stone-700 hover:border-stone-300 hover:bg-stone-50 dark:border-[#2B2724] dark:bg-[#1A1816] dark:text-stone-300 dark:hover:border-[#3D3834] dark:hover:bg-[#22201D]'
                }`}
              >
                {cat.id === 'popular' && (
                  <Sparkles
                    className={`h-3.5 w-3.5 ${
                      active ? 'text-amber-200' : 'text-[#D95D39]'
                    }`}
                  />
                )}
                <span>{cat.label}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[11px] font-mono tabular-nums ${
                    active
                      ? 'bg-white/15 text-stone-100'
                      : 'bg-stone-100 text-stone-500 dark:bg-[#262320] dark:text-stone-400'
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Menu Cards Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h1 className="font-display text-lg font-bold text-stone-900 dark:text-stone-100">
                {CATEGORIES.find((c) => c.id === selectedCategory)?.label}
              </h1>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Cibo e Vino Menu • Tap any dish to preview modifiers
              </p>
            </div>
            <span className="rounded-lg bg-white border border-[#E5E2DA] px-2.5 py-1 text-xs font-medium text-stone-600 dark:bg-[#1A1816] dark:border-[#2B2724] dark:text-stone-400 tabular-nums">
              {filteredItems.length} items shown
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 2xl:grid-cols-4">
            {filteredItems.map((item) => {
              const isSoldOut = item.stockStatus === '86d';
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={isSoldOut}
                  onClick={() => setPreviewItem(item)}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-white text-left transition-all dark:bg-[#1A1816] ${
                    isSoldOut
                      ? 'border-[#E5E2DA] dark:border-[#2B2724] opacity-55 cursor-not-allowed'
                      : item.inCartQty > 0
                      ? 'border-[#D95D39]/70 ring-1 ring-[#D95D39]/25 shadow-sm hover:shadow-md cursor-pointer active:scale-[0.99]'
                      : 'border-[#E5E2DA] dark:border-[#2B2724] shadow-2xs hover:border-stone-300 dark:hover:border-[#3F3A35] hover:shadow-md cursor-pointer active:scale-[0.99]'
                  }`}
                >
                  {/* Visual Top Header Strip */}
                  <div
                    className={`relative flex h-24 w-full items-end justify-between bg-gradient-to-br ${item.accent} dark:from-[#231F1C] dark:to-[#1C1917] p-3.5 border-b border-black/5 dark:border-[#2B2724]`}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.badgeColor} font-display text-sm font-bold text-white shadow-sm`}
                      >
                        {item.code}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                              TAG_STYLES[tag] || 'bg-stone-100 text-stone-700'
                            }`}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Top-right Stock or In-Cart Badge */}
                    <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                      {item.stockStatus === '3 left' || item.stockStatus === '2 left' ? (
                        <span className="rounded-full bg-amber-100 border border-amber-300 px-2 py-0.5 text-[10px] font-bold text-amber-900 dark:bg-amber-950/80 dark:border-amber-700 dark:text-amber-300">
                          {item.stockStatus}
                        </span>
                      ) : null}
                      {isSoldOut && (
                        <span className="rounded-full bg-stone-900 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white dark:bg-stone-700">
                          86&apos;d
                        </span>
                      )}
                      {item.inCartQty > 0 && !isSoldOut && (
                        <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#D95D39] px-1.5 font-mono text-xs font-bold text-white shadow-sm tabular-nums">
                          {item.inCartQty}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <h3 className="font-display text-[15px] font-bold leading-snug text-stone-900 group-hover:text-[#B54220] dark:text-stone-100 dark:group-hover:text-[#F07A57] transition-colors">
                        {item.name}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-stone-500 dark:text-stone-400">
                        {item.subtitle}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between pt-2 border-t border-stone-100 dark:border-[#262320]">
                      <span className="font-mono text-base font-bold text-stone-900 dark:text-stone-100 tabular-nums">
                        ${item.price.toFixed(2)}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-medium text-stone-400 dark:text-stone-500">
                          {item.prepTime}
                        </span>
                        {!isSoldOut && (
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F6F5F1] text-stone-700 group-hover:bg-[#D95D39] group-hover:text-white dark:bg-[#24211E] dark:text-stone-300 transition-colors">
                            <Plus className="h-4 w-4 stroke-[2.5]" />
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* RIGHT PANEL: LIVE ORDER TICKET */}
      <aside className="flex h-full w-[370px] xl:w-[410px] shrink-0 flex-col border-l border-[#E5E2DA] bg-white dark:border-[#2B2724] dark:bg-[#1A1816]">
        {/* Ticket Header */}
        <div className="border-b border-[#E5E2DA] px-5 py-4 dark:border-[#2B2724]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="rounded-lg bg-[#1C1917] px-2.5 py-1 font-mono text-xs font-bold text-white dark:bg-stone-100 dark:text-stone-900 tabular-nums">
                {SAMPLE_TICKET.orderNumber}
              </span>
              <span className="rounded-lg bg-[#FDF0EC] px-2.5 py-1 text-xs font-semibold text-[#C24D2B] dark:bg-[#D95D39]/20 dark:text-[#F48A69]">
                {orderMode}
              </span>
            </div>
            <button
              type="button"
              title="Order Actions"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E2DA] text-stone-500 hover:bg-stone-100 dark:border-[#2B2724] dark:text-stone-400 dark:hover:bg-[#24211E] cursor-pointer"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-stone-900 dark:text-stone-100">
                {SAMPLE_TICKET.table} • {SAMPLE_TICKET.zone}
              </h2>
              <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                {SAMPLE_TICKET.guests} Guests • Server: {currentStaff.shortName} •{' '}
                {SAMPLE_TICKET.openedAt}
              </p>
            </div>
          </div>
        </div>

        {/* Line Items List */}
        <div className="flex-1 overflow-y-auto px-5 py-3 divide-y divide-[#F0EEE8] dark:divide-[#262320]">
          {SAMPLE_TICKET.items.map((line) => {
            const lineTotal = (line.unitPrice + line.extraPrice) * line.qty;
            return (
              <div key={line.id} className="py-3.5 first:pt-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          line.status === 'sent'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70'
                            : 'bg-amber-50 text-amber-800 border border-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70'
                        }`}
                      >
                        {line.status === 'sent' ? (
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        ) : (
                          <Flame className="h-2.5 w-2.5" />
                        )}
                        {line.status === 'sent' ? 'Sent' : 'Unsent'}
                      </span>
                      <span className="text-[11px] font-medium text-stone-400 dark:text-stone-500">
                        {line.course}
                      </span>
                    </div>

                    <h3 className="mt-1.5 text-sm font-semibold text-stone-900 dark:text-stone-100 leading-snug">
                      {line.name}
                    </h3>

                    {line.modifiers.length > 0 && (
                      <ul className="mt-1 space-y-0.5">
                        {line.modifiers.map((mod) => (
                          <li
                            key={mod}
                            className="text-xs text-stone-500 dark:text-stone-400 pl-2 border-l-2 border-stone-200 dark:border-stone-700"
                          >
                            {mod}
                          </li>
                        ))}
                      </ul>
                    )}

                    {line.note && (
                      <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-rose-50 border border-rose-200/80 px-2.5 py-1 text-[11px] font-semibold text-rose-700 dark:bg-rose-950/60 dark:border-rose-800/70 dark:text-rose-300">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>{line.note}</span>
                      </div>
                    )}
                  </div>

                  {/* Price & Stepper */}
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <span className="font-mono text-sm font-bold text-stone-900 dark:text-stone-100 tabular-nums">
                      ${lineTotal.toFixed(2)}
                    </span>
                    <div className="flex items-center gap-1 rounded-lg border border-[#E5E2DA] bg-[#FAF9F6] p-0.5 dark:border-[#2B2724] dark:bg-[#121110]">
                      <button
                        type="button"
                        className="flex h-6 w-6 items-center justify-center rounded-md text-stone-600 hover:bg-white dark:text-stone-300 dark:hover:bg-[#24211E] cursor-pointer"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-5 text-center font-mono text-xs font-bold text-stone-900 dark:text-stone-100 tabular-nums">
                        {line.qty}
                      </span>
                      <button
                        type="button"
                        className="flex h-6 w-6 items-center justify-center rounded-md text-stone-600 hover:bg-white dark:text-stone-300 dark:hover:bg-[#24211E] cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Ticket Footer */}
        <div className="border-t border-[#E5E2DA] bg-[#FAF9F6] p-5 dark:border-[#2B2724] dark:bg-[#151412]">
          {/* Quick Ticket Actions */}
          <div className="grid grid-cols-4 gap-2 mb-4">
            {[
              { label: 'Discount', icon: Percent },
              { label: 'Note', icon: StickyNote },
              { label: 'Split', icon: Split },
              { label: 'Clear', icon: Trash2 },
            ].map((act) => {
              const Icon = act.icon;
              return (
                <button
                  key={act.label}
                  type="button"
                  onClick={act.label === 'Split' ? () => setCheckoutOpen(true) : undefined}
                  className="flex flex-col items-center justify-center gap-1 rounded-xl border border-[#E5E2DA] bg-white py-2 text-[11px] font-semibold text-stone-600 hover:border-stone-300 hover:text-stone-900 dark:border-[#2B2724] dark:bg-[#1A1816] dark:text-stone-300 dark:hover:border-[#3D3834] dark:hover:text-white transition-colors cursor-pointer"
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{act.label}</span>
                </button>
              );
            })}
          </div>

          {/* Totals */}
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-stone-600 dark:text-stone-400">
              <span>Subtotal (5 items)</span>
              <span className="font-mono tabular-nums">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-stone-600 dark:text-stone-400">
              <span>Tax (8.25%)</span>
              <span className="font-mono tabular-nums">${tax.toFixed(2)}</span>
            </div>
            <div className="flex items-baseline justify-between pt-2 border-t border-dashed border-[#D6D3CB] dark:border-[#332F2C]">
              <span className="font-display text-base font-bold text-stone-900 dark:text-stone-100">
                Total Due
              </span>
              <span className="font-mono text-2xl font-bold text-stone-900 dark:text-stone-50 tabular-nums">
                ${total.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Primary Buttons */}
          <div className="mt-4 grid grid-cols-5 gap-2.5">
            <button
              type="button"
              className="col-span-2 flex items-center justify-center gap-1.5 rounded-xl border border-stone-800 bg-stone-900 py-3.5 text-xs font-semibold text-white hover:bg-stone-800 dark:border-[#3A3530] dark:bg-[#262320] dark:hover:bg-[#312D29] transition-colors cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Fire (2)</span>
            </button>
            <button
              type="button"
              onClick={() => setCheckoutOpen(true)}
              className="col-span-3 flex items-center justify-center gap-2 rounded-xl bg-[#D95D39] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#D95D39]/25 hover:bg-[#C24D2B] transition-colors cursor-pointer"
            >
              <CreditCard className="h-4 w-4" />
              <span className="tabular-nums">Pay ${total.toFixed(2)}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Modals for visual inspection */}
      <ModifierModal item={previewItem} onClose={() => setPreviewItem(null)} />
      <CheckoutModal
        open={checkoutOpen}
        subtotal={subtotal}
        tax={tax}
        onClose={() => setCheckoutOpen(false)}
      />
    </div>
  );
}

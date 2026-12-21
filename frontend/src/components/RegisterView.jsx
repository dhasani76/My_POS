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
  PlusCircle,
} from 'lucide-react';
import ModifierModal from './ModifierModal';
import CheckoutModal from './CheckoutModal';

const MODES = ['Dine-In', 'Takeout', 'Delivery'];

const COURSE_META = {
  0: { label: 'Drinks & Bar', subtitle: 'Beverages' },
  1: { label: '1st Course', subtitle: 'Appetizers & Salads' },
  2: { label: '2nd Course', subtitle: 'Mains' },
  3: { label: '3rd Course', subtitle: 'Desserts' },
  4: { label: '4th Course', subtitle: 'Specials' },
};

const TAG_STYLES = {
  V: 'bg-emerald-100/90 text-emerald-800 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800/70',
  GF: 'bg-amber-100/90 text-amber-800 border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800/70',
  Spicy: 'bg-rose-100/90 text-rose-800 border-rose-200 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-800/70',
};

export default function RegisterView({
  categories,
  menuItems,
  modifierGroups,
  activeOrder,
  currentStaff,
  settings,
  onGoToTables,
  onCreateOrder,
  onAddItem,
  onUpdateItemQty,
  onRemoveItem,
  onFireOrder,
  onApplyDiscount,
  onCheckoutOrder,
}) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSubcategory, setSelectedSubcategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewItem, setPreviewItem] = useState(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const orderMode = activeOrder?.channel || 'Dine-In';

  const popularCount = menuItems.filter((i) => i.popular).length;
  const categoryPills = [
    { slug: 'all', name: 'All Items', count: menuItems.length, subcategories: [] },
    { slug: 'popular', name: 'Popular', count: popularCount, subcategories: [] },
    ...categories.map((c) => ({
      slug: c.slug,
      name: c.name,
      count: c.item_count,
      subcategories: c.subcategories || [],
    })),
  ];

  const activeCategoryObj = categoryPills.find((c) => c.slug === selectedCategory);
  const activeSubcategories = activeCategoryObj?.subcategories || [];

  const filteredItems = menuItems.filter((item) => {
    let matchesCat = false;
    if (selectedCategory === 'all') {
      matchesCat = true;
    } else if (selectedCategory === 'popular') {
      matchesCat = item.popular;
    } else if (selectedSubcategory !== 'all') {
      matchesCat = item.category_slug === selectedSubcategory;
    } else {
      matchesCat =
        item.category_slug === selectedCategory ||
        item.parent_category_slug === selectedCategory;
    }
    const matchesQuery =
      !searchQuery.trim() ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesQuery;
  });

  // Compute qty of each menu item currently in activeOrder
  const inCartMap = {};
  (activeOrder?.items || []).forEach((line) => {
    if (line.menu_item_id) {
      inCartMap[line.menu_item_id] = (inCartMap[line.menu_item_id] || 0) + line.qty;
    }
  });

  const unsentCount = (activeOrder?.items || []).filter((i) => i.status === 'new').length;
  const totalQty = (activeOrder?.items || []).reduce((s, i) => s + i.qty, 0);

  const handleModeClick = async (mode) => {
    if (mode === 'Dine-In') {
      onGoToTables();
      return;
    }
    await onCreateOrder({
      channel: mode,
      customer_name: mode === 'Takeout' ? 'Counter Guest' : 'Delivery Order',
      guests: 1,
    });
  };

  const handleConfirmModifier = async (payload) => {
    await onAddItem(payload);
    setPreviewItem(null);
  };

  const handleQuickDiscount = async () => {
    if (!activeOrder) return;
    const nextDisc = activeOrder.discount_amount > 0 ? 0 : Number((activeOrder.subtotal * 0.1).toFixed(2));
    await onApplyDiscount(nextDisc);
  };

  const openedTime = activeOrder?.opened_at
    ? new Date(activeOrder.opened_at).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      })
    : '';

  return (
    <div className="flex h-full min-h-0 flex-1 overflow-hidden">
      {/* LEFT / CENTER: MENU & REGISTER WORKSPACE */}
      <section className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top Utility Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E2DA] bg-white px-6 py-3.5 dark:border-[#2B2724] dark:bg-[#1A1816]">
          <div className="flex items-center gap-3">
            <div className="flex items-center rounded-xl bg-[#F0EEE8] p-1 dark:bg-[#121110]">
              {MODES.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => handleModeClick(mode)}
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
              <span>{activeOrder ? activeOrder.destination_label.split('•')[0].trim() : 'Select Table'}</span>
              <span className="text-stone-400 dark:text-stone-500">•</span>
              <Users className="h-3.5 w-3.5 text-stone-500 dark:text-stone-400" />
              <span>{activeOrder?.guests || 0}</span>
              <ChevronDown className="h-3.5 w-3.5 text-stone-400" />
            </button>
          </div>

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
              <span className="tabular-nums">Live Sync</span>
            </div>
          </div>
        </header>

        {/* Category Filter Strip */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#E5E2DA] bg-[#FAF9F6]/80 px-6 py-3 dark:border-[#2B2724] dark:bg-[#151412] shrink-0">
          {categoryPills.map((cat) => {
            const active = selectedCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.slug);
                  setSelectedSubcategory('all');
                }}
                className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer border ${
                  active
                    ? 'border-[#1C1917] bg-[#1C1917] text-white shadow-xs dark:border-[#D95D39] dark:bg-[#D95D39]'
                    : 'border-[#E5E2DA] bg-white text-stone-700 hover:border-stone-300 hover:bg-stone-50 dark:border-[#2B2724] dark:bg-[#1A1816] dark:text-stone-300 dark:hover:border-[#3D3834] dark:hover:bg-[#22201D]'
                }`}
              >
                {cat.slug === 'popular' && (
                  <Sparkles
                    className={`h-3.5 w-3.5 ${
                      active ? 'text-amber-200' : 'text-[#D95D39]'
                    }`}
                  />
                )}
                <span>{cat.name}</span>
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

        {/* Subcategory Pill Strip (shown when active top-level category has subcategories) */}
        {activeSubcategories.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-b border-[#E5E2DA] bg-white px-6 py-2.5 dark:border-[#2B2724] dark:bg-[#1A1816] shrink-0">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 mr-1">
              {activeCategoryObj.name}:
            </span>
            <button
              type="button"
              onClick={() => setSelectedSubcategory('all')}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                selectedSubcategory === 'all'
                  ? 'bg-[#FDF0EC] text-[#B54220] border border-[#D95D39]/40 dark:bg-[#D95D39]/20 dark:text-[#F89C7F]'
                  : 'bg-[#FAF9F6] text-stone-600 border border-[#E5E2DA] hover:bg-stone-100 dark:bg-[#121110] dark:border-[#2B2724] dark:text-stone-300'
              }`}
            >
              All {activeCategoryObj.name}
            </button>
            {activeSubcategories.map((sub) => {
              const subActive = selectedSubcategory === sub.slug;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setSelectedSubcategory(sub.slug)}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition-colors cursor-pointer border ${
                    subActive
                      ? 'bg-[#FDF0EC] text-[#B54220] border-[#D95D39]/50 dark:bg-[#D95D39]/20 dark:text-[#F89C7F]'
                      : 'bg-[#FAF9F6] text-stone-600 border-[#E5E2DA] hover:bg-stone-100 dark:bg-[#121110] dark:border-[#2B2724] dark:text-stone-300'
                  }`}
                >
                  <span>{sub.name}</span>
                  <span className="font-mono text-[10px] opacity-75">
                    {sub.direct_item_count}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Menu Cards Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h1 className="font-display text-lg font-bold text-stone-900 dark:text-stone-100">
                {categoryPills.find((c) => c.slug === selectedCategory)?.name || 'Menu'}
              </h1>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Cibo e Vino Live Menu • Tap any dish to add or customize modifiers
              </p>
            </div>
            <span className="rounded-lg bg-white border border-[#E5E2DA] px-2.5 py-1 text-xs font-medium text-stone-600 dark:bg-[#1A1816] dark:border-[#2B2724] dark:text-stone-400 tabular-nums">
              {filteredItems.length} items shown
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 2xl:grid-cols-4">
            {filteredItems.map((item) => {
              const isSoldOut = !item.in_stock;
              const inCartQty = inCartMap[item.id] || 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={isSoldOut}
                  onClick={() => setPreviewItem(item)}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-white text-left transition-all dark:bg-[#1A1816] ${
                    isSoldOut
                      ? 'border-[#E5E2DA] dark:border-[#2B2724] opacity-55 cursor-not-allowed'
                      : inCartQty > 0
                      ? 'border-[#D95D39]/70 ring-1 ring-[#D95D39]/25 shadow-sm hover:shadow-md cursor-pointer active:scale-[0.99]'
                      : 'border-[#E5E2DA] dark:border-[#2B2724] shadow-2xs hover:border-stone-300 dark:hover:border-[#3F3A35] hover:shadow-md cursor-pointer active:scale-[0.99]'
                  }`}
                >
                  <div
                    className={`relative flex h-24 w-full items-end justify-between bg-gradient-to-br ${item.accent} dark:from-[#231F1C] dark:to-[#1C1917] p-3.5 border-b border-black/5 dark:border-[#2B2724]`}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.badge_color} font-display text-sm font-bold text-white shadow-sm`}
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

                    <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                      {item.stock_note && !isSoldOut && (
                        <span className="rounded-full bg-amber-100 border border-amber-300 px-2 py-0.5 text-[10px] font-bold text-amber-900 dark:bg-amber-950/80 dark:border-amber-700 dark:text-amber-300">
                          {item.stock_note}
                        </span>
                      )}
                      {isSoldOut && (
                        <span className="rounded-full bg-stone-900 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white dark:bg-stone-700">
                          86&apos;d
                        </span>
                      )}
                      {inCartQty > 0 && !isSoldOut && (
                        <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#D95D39] px-1.5 font-mono text-xs font-bold text-white shadow-sm tabular-nums">
                          {inCartQty}
                        </span>
                      )}
                    </div>
                  </div>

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
                          {item.prep_time}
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
                {activeOrder ? activeOrder.order_number : 'NEW'}
              </span>
              <span className="rounded-lg bg-[#FDF0EC] px-2.5 py-1 text-xs font-semibold text-[#C24D2B] dark:bg-[#D95D39]/20 dark:text-[#F48A69]">
                {orderMode}
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                onCreateOrder({
                  channel: 'Takeout',
                  customer_name: 'Walk-In Guest',
                  guests: 1,
                })
              }
              title="Start New Takeout Order"
              className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] px-2.5 py-1 text-[11px] font-semibold text-stone-600 hover:bg-stone-100 dark:border-[#2B2724] dark:text-stone-300 dark:hover:bg-[#24211E] cursor-pointer"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span>New</span>
            </button>
          </div>

          <div className="mt-3">
            <h2 className="font-display text-base font-bold text-stone-900 dark:text-stone-100">
              {activeOrder ? activeOrder.destination_label : 'No Active Ticket'}
            </h2>
            <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
              {activeOrder
                ? `${activeOrder.guests} Guests • Server: ${
                    activeOrder.server_name || currentStaff?.short_name || 'Staff'
                  } • ${openedTime}`
                : 'Tap any menu item or pick a table to start an order'}
            </p>
          </div>
        </div>

        {/* Line Items List — Grouped by Course with Horizontal Divider Lines */}
        <div className="flex-1 overflow-y-auto px-5 py-3">
          {!activeOrder || activeOrder.items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-stone-400 py-12">
              <p className="text-sm font-semibold text-stone-500 dark:text-stone-400">
                Ticket is empty
              </p>
              <p className="mt-1 text-xs">
                Tap dishes on the left to add them to this order
              </p>
            </div>
          ) : (
            (() => {
              const grouped = new Map();
              activeOrder.items.forEach((line) => {
                const key = line.course_order ?? 2;
                if (!grouped.has(key)) grouped.set(key, []);
                grouped.get(key).push(line);
              });
              const sortedCourses = Array.from(grouped.entries()).sort(
                ([a], [b]) => a - b
              );

              return sortedCourses.map(([courseKey, lines], groupIdx) => {
                const meta = COURSE_META[courseKey] || {
                  label: `Course ${courseKey}`,
                  subtitle: '',
                };
                return (
                  <div key={courseKey} className={groupIdx > 0 ? 'mt-4' : ''}>
                    {/* Horizontal Course Separator Line */}
                    <div className="mb-2 flex items-center gap-2.5">
                      <div className="h-[1.5px] flex-1 bg-stone-300 dark:bg-[#3A3530]" />
                      <span className="shrink-0 rounded-full border border-[#E5E2DA] bg-[#FAF9F6] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-stone-600 dark:border-[#332F2C] dark:bg-[#121110] dark:text-stone-300">
                        {meta.label}
                      </span>
                      <div className="h-[1.5px] flex-1 bg-stone-300 dark:bg-[#3A3530]" />
                    </div>

                    <div className="divide-y divide-[#F0EEE8] dark:divide-[#262320]">
                      {lines.map((line) => {
                        const lineTotal = (line.unit_price + line.extra_price) * line.qty;
                        const isSentOrDone = line.status === 'sent' || line.status === 'done';
                        return (
                          <div key={line.id} className="py-3 first:pt-1">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                      isSentOrDone
                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70'
                                        : 'bg-amber-50 text-amber-800 border border-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70'
                                    }`}
                                  >
                                    {isSentOrDone ? (
                                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                                    ) : (
                                      <Flame className="h-2.5 w-2.5" />
                                    )}
                                    {line.status === 'done'
                                      ? 'Ready'
                                      : line.status === 'sent'
                                      ? 'Sent'
                                      : 'Unsent'}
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

                              <div className="flex flex-col items-end gap-2 shrink-0">
                                <span className="font-mono text-sm font-bold text-stone-900 dark:text-stone-100 tabular-nums">
                                  ${lineTotal.toFixed(2)}
                                </span>
                                <div className="flex items-center gap-1 rounded-lg border border-[#E5E2DA] bg-[#FAF9F6] p-0.5 dark:border-[#2B2724] dark:bg-[#121110]">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      line.qty > 1
                                        ? onUpdateItemQty(line.id, line.qty - 1)
                                        : onRemoveItem(line.id)
                                    }
                                    className="flex h-6 w-6 items-center justify-center rounded-md text-stone-600 hover:bg-white dark:text-stone-300 dark:hover:bg-[#24211E] cursor-pointer"
                                  >
                                    <Minus className="h-3 w-3" />
                                  </button>
                                  <span className="w-5 text-center font-mono text-xs font-bold text-stone-900 dark:text-stone-100 tabular-nums">
                                    {line.qty}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => onUpdateItemQty(line.id, line.qty + 1)}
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
                  </div>
                );
              });
            })()
          )}
        </div>

        {/* Ticket Footer */}
        <div className="border-t border-[#E5E2DA] bg-[#FAF9F6] p-5 dark:border-[#2B2724] dark:bg-[#151412]">
          <div className="grid grid-cols-4 gap-2 mb-4">
            <button
              type="button"
              onClick={handleQuickDiscount}
              disabled={!activeOrder}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl border py-2 text-[11px] font-semibold transition-colors cursor-pointer ${
                activeOrder?.discount_amount > 0
                  ? 'border-[#D95D39] bg-[#FDF0EC] text-[#B54220] dark:bg-[#D95D39]/20 dark:text-[#F89C7F]'
                  : 'border-[#E5E2DA] bg-white text-stone-600 hover:text-stone-900 dark:border-[#2B2724] dark:bg-[#1A1816] dark:text-stone-300'
              }`}
            >
              <Percent className="h-3.5 w-3.5" />
              <span>{activeOrder?.discount_amount > 0 ? '10% Off' : 'Discount'}</span>
            </button>
            <button
              type="button"
              onClick={onGoToTables}
              className="flex flex-col items-center justify-center gap-1 rounded-xl border border-[#E5E2DA] bg-white py-2 text-[11px] font-semibold text-stone-600 hover:text-stone-900 dark:border-[#2B2724] dark:bg-[#1A1816] dark:text-stone-300 cursor-pointer"
            >
              <StickyNote className="h-3.5 w-3.5" />
              <span>Tables</span>
            </button>
            <button
              type="button"
              disabled={!activeOrder || activeOrder.items.length === 0}
              onClick={() => setCheckoutOpen(true)}
              className="flex flex-col items-center justify-center gap-1 rounded-xl border border-[#E5E2DA] bg-white py-2 text-[11px] font-semibold text-stone-600 hover:text-stone-900 disabled:opacity-50 dark:border-[#2B2724] dark:bg-[#1A1816] dark:text-stone-300 cursor-pointer"
            >
              <Split className="h-3.5 w-3.5" />
              <span>Split</span>
            </button>
            <button
              type="button"
              disabled={!activeOrder || activeOrder.items.length === 0}
              onClick={() => {
                const last = activeOrder?.items?.[activeOrder.items.length - 1];
                if (last) onRemoveItem(last.id);
              }}
              className="flex flex-col items-center justify-center gap-1 rounded-xl border border-[#E5E2DA] bg-white py-2 text-[11px] font-semibold text-stone-600 hover:text-rose-600 disabled:opacity-50 dark:border-[#2B2724] dark:bg-[#1A1816] dark:text-stone-300 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Void Last</span>
            </button>
          </div>

          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-stone-600 dark:text-stone-400">
              <span>Subtotal ({totalQty} items)</span>
              <span className="font-mono tabular-nums">
                ${(activeOrder?.subtotal || 0).toFixed(2)}
              </span>
            </div>
            {activeOrder?.discount_amount > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                <span>Discount (10%)</span>
                <span className="font-mono tabular-nums">
                  -${activeOrder.discount_amount.toFixed(2)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-stone-600 dark:text-stone-400">
              <span>
                Tax ({((settings?.tax_rate ?? 0.0825) * 100).toFixed(2)}%)
              </span>
              <span className="font-mono tabular-nums">
                ${(activeOrder?.tax || 0).toFixed(2)}
              </span>
            </div>
            <div className="flex items-baseline justify-between pt-2 border-t border-dashed border-[#D6D3CB] dark:border-[#332F2C]">
              <span className="font-display text-base font-bold text-stone-900 dark:text-stone-100">
                Total Due
              </span>
              <span className="font-mono text-2xl font-bold text-stone-900 dark:text-stone-50 tabular-nums">
                ${(activeOrder?.total || 0).toFixed(2)}
              </span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-5 gap-2.5">
            <button
              type="button"
              disabled={!activeOrder || unsentCount === 0}
              onClick={onFireOrder}
              className="col-span-2 flex items-center justify-center gap-1.5 rounded-xl border border-stone-800 bg-stone-900 py-3.5 text-xs font-semibold text-white hover:bg-stone-800 disabled:opacity-45 dark:border-[#3A3530] dark:bg-[#262320] dark:hover:bg-[#312D29] transition-colors cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Fire ({unsentCount})</span>
            </button>
            <button
              type="button"
              disabled={!activeOrder || activeOrder.items.length === 0}
              onClick={() => setCheckoutOpen(true)}
              className="col-span-3 flex items-center justify-center gap-2 rounded-xl bg-[#D95D39] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#D95D39]/25 hover:bg-[#C24D2B] disabled:opacity-45 transition-colors cursor-pointer"
            >
              <CreditCard className="h-4 w-4" />
              <span className="tabular-nums">
                Pay ${(activeOrder?.total || 0).toFixed(2)}
              </span>
            </button>
          </div>
        </div>
      </aside>

      <ModifierModal
        item={previewItem}
        modifierGroups={modifierGroups}
        onConfirm={handleConfirmModifier}
        onClose={() => setPreviewItem(null)}
      />
      <CheckoutModal
        open={checkoutOpen}
        order={activeOrder}
        tipPresets={settings?.tip_presets}
        onCompletePayment={async (payload) => {
          await onCheckoutOrder(payload);
          setCheckoutOpen(false);
        }}
        onClose={() => setCheckoutOpen(false)}
      />
    </div>
  );
}

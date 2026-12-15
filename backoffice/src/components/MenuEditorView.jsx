import { useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  SlidersHorizontal,
  UtensilsCrossed,
  X,
  GripVertical,
  Check,
  ChefHat,
} from 'lucide-react';
import {
  MENU_CATEGORIES,
  MENU_ITEMS_ADMIN,
  MODIFIER_GROUPS,
} from '../data/mockBackofficeData';

const TAG_BADGE = {
  V: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70',
  GF: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70',
  Spicy:
    'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/70',
};

export default function MenuEditorView() {
  const [subTab, setSubTab] = useState('items');
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [editingItem, setEditingItem] = useState(null);

  const filteredItems = MENU_ITEMS_ADMIN.filter((item) => {
    const matchCat = category === 'all' || item.categoryId === category;
    const matchSearch =
      !search.trim() ||
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.sku.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const openNewItemModal = () => {
    setEditingItem({
      isNew: true,
      name: '',
      sku: 'MNS-220',
      categoryId: 'mains',
      price: 26.0,
      cost: 7.5,
      prepTime: '12m',
      station: 'Grill & Oven',
      description: '',
      tags: ['GF'],
      inStock: true,
    });
  };

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E2DA] bg-white px-6 py-4 dark:border-[#2B2724] dark:bg-[#1A1816]">
        <div>
          <h1 className="font-display text-xl font-bold text-stone-900 dark:text-stone-100">
            Menu &amp; Modifiers Editor
          </h1>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Add, edit, price, and route Cibo e Vino dishes and modifier groups to POS &amp; KDS
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Sub-view Switch */}
          <div className="flex items-center rounded-xl bg-[#F0EEE8] p-1 dark:bg-[#121110]">
            <button
              type="button"
              onClick={() => setSubTab('items')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                subTab === 'items'
                  ? 'bg-white text-stone-900 shadow-xs dark:bg-[#262320] dark:text-stone-100'
                  : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
              }`}
            >
              <UtensilsCrossed className="h-3.5 w-3.5" />
              <span>Menu Items (12)</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('modifiers')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                subTab === 'modifiers'
                  ? 'bg-white text-stone-900 shadow-xs dark:bg-[#262320] dark:text-stone-100'
                  : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Modifier Groups (4)</span>
            </button>
          </div>

          <button
            type="button"
            onClick={openNewItemModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#D95D39] px-4 py-2 text-xs font-bold text-white shadow-md shadow-[#D95D39]/25 hover:bg-[#C24D2B] transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>{subTab === 'items' ? 'Add Menu Item' : 'New Modifier Group'}</span>
          </button>
        </div>
      </header>

      {subTab === 'items' ? (
        <div className="flex min-h-0 flex-1 overflow-hidden">
          {/* Left Categories Rail */}
          <aside className="hidden lg:flex w-52 shrink-0 flex-col justify-between border-r border-[#E5E2DA] bg-[#FAF9F6] p-3.5 dark:border-[#2B2724] dark:bg-[#151412]">
            <div>
              <div className="mb-2.5 flex items-center justify-between px-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                  Categories
                </span>
                <button
                  type="button"
                  className="text-[11px] font-bold text-[#D95D39] hover:underline cursor-pointer"
                >
                  + Add
                </button>
              </div>
              <div className="space-y-1">
                {MENU_CATEGORIES.map((cat) => {
                  const active = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-white text-stone-900 shadow-2xs border border-[#E5E2DA] dark:bg-[#22201D] dark:text-stone-100 dark:border-[#34302C]'
                          : 'text-stone-600 hover:bg-stone-200/50 dark:text-stone-400 dark:hover:bg-[#1E1C1A]'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {cat.id !== 'all' && (
                          <GripVertical className="h-3.5 w-3.5 text-stone-300 dark:text-stone-600" />
                        )}
                        <span>{cat.name}</span>
                      </span>
                      <span className="font-mono text-[11px] text-stone-400">
                        {cat.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-[#E5E2DA] bg-white p-3 text-xs dark:border-[#2B2724] dark:bg-[#1A1816]">
              <div className="font-semibold text-stone-800 dark:text-stone-200">
                Avg Food Margin
              </div>
              <div className="mt-1 font-mono text-xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                72.4%
              </div>
              <p className="mt-0.5 text-[11px] text-stone-400">
                Across 12 active dishes
              </p>
            </div>
          </aside>

          {/* Main Items Table */}
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
            {/* Search Bar */}
            <div className="flex items-center justify-between gap-4 border-b border-[#E5E2DA] bg-white/70 px-6 py-3 dark:border-[#2B2724] dark:bg-[#1A1816]/60">
              <div className="relative w-full max-w-sm">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search menu item or SKU..."
                  className="w-full rounded-xl border border-[#E5E2DA] bg-white py-2 pr-3 pl-10 text-xs text-stone-800 placeholder:text-stone-400 focus:border-[#D95D39] focus:outline-none dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
                />
              </div>
              <span className="text-xs font-medium text-stone-500 dark:text-stone-400 shrink-0 tabular-nums">
                Showing {filteredItems.length} of {MENU_ITEMS_ADMIN.length} items
              </span>
            </div>

            {/* Table Container */}
            <div className="flex-1 overflow-auto p-5">
              <div className="overflow-x-auto rounded-2xl border border-[#E5E2DA] bg-white shadow-2xs dark:border-[#2B2724] dark:bg-[#1A1816]">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E5E2DA] bg-[#FAF9F6] text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:border-[#2B2724] dark:bg-[#151412] dark:text-stone-400">
                      <th className="px-4 py-3">Dish / SKU</th>
                      <th className="px-2.5 py-3 whitespace-nowrap">Category</th>
                      <th className="px-2.5 py-3 whitespace-nowrap">KDS Station</th>
                      <th className="px-2.5 py-3 text-right whitespace-nowrap">Price / Margin</th>
                      <th className="px-2.5 py-3 text-center whitespace-nowrap">Status</th>
                      <th className="px-4 py-3 text-right whitespace-nowrap">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0EEE8] dark:divide-[#262320]">
                    {filteredItems.map((item) => {
                      const margin = Math.round(
                        ((item.price - item.cost) / item.price) * 100
                      );
                      return (
                        <tr
                          key={item.id}
                          className="hover:bg-[#FAF9F6] dark:hover:bg-[#201E1B] transition-colors"
                        >
                          <td className="px-4 py-3 max-w-[230px]">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[13px] font-semibold text-stone-900 dark:text-stone-100">
                                {item.name}
                              </span>
                              {item.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className={`rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                                    TAG_BADGE[tag] || ''
                                  }`}
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                            <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-stone-400">
                              <span className="font-mono shrink-0">{item.sku}</span>
                              <span>•</span>
                              <span className="truncate">
                                {item.description}
                              </span>
                            </div>
                          </td>
                          <td className="px-2.5 py-3 whitespace-nowrap">
                            <span className="rounded-lg bg-stone-100 px-2 py-1 text-[11px] font-semibold text-stone-700 dark:bg-[#262320] dark:text-stone-300">
                              {item.categoryLabel}
                            </span>
                          </td>
                          <td className="px-2.5 py-3 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 dark:text-stone-300">
                              <ChefHat className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                              {item.station}
                            </span>
                          </td>
                          <td className="px-2.5 py-3 text-right whitespace-nowrap">
                            <div className="font-mono text-sm font-bold text-stone-900 dark:text-stone-100 tabular-nums">
                              ${item.price.toFixed(2)}
                            </div>
                            <div className="font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                              {margin}% margin
                            </div>
                          </td>
                          <td className="px-2.5 py-3 text-center whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                                item.inStock
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300'
                                  : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300'
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  item.inStock ? 'bg-emerald-500' : 'bg-rose-500'
                                }`}
                              />
                              {item.inStock ? 'In Stock' : "86'd"}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setEditingItem(item)}
                                title="Edit Item"
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E2DA] bg-white text-stone-600 hover:border-[#D95D39] hover:text-[#D95D39] dark:border-[#2B2724] dark:bg-[#151412] dark:text-stone-300 cursor-pointer"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                title="Delete Item"
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E2DA] bg-white text-stone-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 dark:border-[#2B2724] dark:bg-[#151412] dark:text-stone-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-400 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Modifier Groups Grid */
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {MODIFIER_GROUPS.map((group) => (
              <div
                key={group.id}
                className="rounded-2xl border border-[#E5E2DA] bg-white p-5 shadow-2xs dark:border-[#2B2724] dark:bg-[#1A1816]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-bold text-stone-900 dark:text-stone-100">
                      {group.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                      {group.rule} • Linked to {group.linkedItems} menu items
                    </p>
                  </div>
                  <button
                    type="button"
                    className="rounded-lg border border-[#E5E2DA] px-2.5 py-1 text-xs font-semibold text-stone-600 hover:bg-stone-50 dark:border-[#2B2724] dark:text-stone-300 dark:hover:bg-[#24211E] cursor-pointer"
                  >
                    Edit
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {group.options.map((opt) => (
                    <span
                      key={opt}
                      className="rounded-lg border border-[#E5E2DA] bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-stone-700 dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-300"
                    >
                      {opt}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add / Edit Menu Item Modal Preview */}
      {editingItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/55 p-4 backdrop-blur-[2px]"
          onClick={() => setEditingItem(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Edit menu item"
            className="w-full max-w-2xl overflow-hidden rounded-3xl border border-[#E5E2DA] bg-white shadow-2xl dark:border-[#2B2724] dark:bg-[#1A1816]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E5E2DA] bg-[#FAF9F6] px-6 py-4 dark:border-[#2B2724] dark:bg-[#151412]">
              <div>
                <h2 className="font-display text-lg font-bold text-stone-900 dark:text-stone-100">
                  {editingItem.isNew ? 'Add New Menu Item' : `Edit ${editingItem.name}`}
                </h2>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  Syncs immediately to all Android POS tablets &amp; Kitchen Display
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setEditingItem(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E2DA] text-stone-500 hover:bg-stone-100 dark:border-[#2B2724] dark:text-stone-400 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[70vh] space-y-4 overflow-y-auto p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    Dish / Drink Name
                  </label>
                  <input
                    type="text"
                    defaultValue={editingItem.name}
                    placeholder="e.g., Cacio e Pepe Tonnarelli"
                    className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-semibold text-stone-900 focus:border-[#D95D39] focus:outline-none dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    SKU Code
                  </label>
                  <input
                    type="text"
                    defaultValue={editingItem.sku}
                    className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2.5 font-mono text-sm text-stone-900 focus:border-[#D95D39] focus:outline-none dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                  Short Description (shown on POS card)
                </label>
                <input
                  type="text"
                  defaultValue={editingItem.description}
                  placeholder="Key ingredients, tasting notes..."
                  className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-stone-900 focus:border-[#D95D39] focus:outline-none dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    Category
                  </label>
                  <select
                    defaultValue={editingItem.categoryId}
                    className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3 py-2.5 text-xs font-semibold text-stone-800 dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
                  >
                    {MENU_CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    Menu Price ($)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    defaultValue={editingItem.price}
                    className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3 py-2.5 font-mono text-sm font-bold text-stone-900 dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    Food Cost ($)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    defaultValue={editingItem.cost}
                    className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3 py-2.5 font-mono text-sm text-stone-900 dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    KDS Station
                  </label>
                  <select
                    defaultValue={editingItem.station}
                    className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3 py-2.5 text-xs font-semibold text-stone-800 dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
                  >
                    <option>Grill &amp; Oven</option>
                    <option>Wood Oven</option>
                    <option>Hot Line</option>
                    <option>Garde Manger</option>
                    <option>Bar</option>
                    <option>Pastry</option>
                  </select>
                </div>
              </div>

              {/* Linked Modifier Groups */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                  Attached Modifier Groups
                </label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {MODIFIER_GROUPS.map((g, idx) => {
                    const checked = idx < 2;
                    return (
                      <div
                        key={g.id}
                        className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs font-semibold ${
                          checked
                            ? 'border-[#D95D39] bg-[#FDF0EC]/60 text-stone-900 dark:bg-[#D95D39]/15 dark:text-stone-100'
                            : 'border-[#E5E2DA] text-stone-600 dark:border-[#2B2724] dark:text-stone-400'
                        }`}
                      >
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded border ${
                            checked
                              ? 'border-[#D95D39] bg-[#D95D39] text-white'
                              : 'border-stone-300 dark:border-stone-600'
                          }`}
                        >
                          {checked && <Check className="h-3 w-3 stroke-[3]" />}
                        </span>
                        <span>{g.name}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-[#E5E2DA] bg-[#FAF9F6] px-6 py-4 dark:border-[#2B2724] dark:bg-[#151412]">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="rounded-xl border border-[#E5E2DA] bg-white px-4 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-50 dark:border-[#2B2724] dark:bg-[#1A1816] dark:text-stone-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="rounded-xl bg-[#D95D39] px-5 py-2 text-xs font-bold text-white shadow-md shadow-[#D95D39]/25 hover:bg-[#C24D2B] cursor-pointer"
              >
                Save Menu Item
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

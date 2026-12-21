import { useState } from 'react';
import {
  Plus,
  GripVertical,
  Pencil,
  Trash2,
  FolderTree,
  CornerDownRight,
  ArrowDownAZ,
  ListOrdered,
  ArrowUp,
  ArrowDown,
  X,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { backofficeApi } from '../api';

const COURSE_OPTIONS = [
  { value: 0, short: 'Drinks & Bar', label: 'Drinks & Bar (Top of Ticket)', badge: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/70' },
  { value: 1, short: '1st Course', label: '1st Course (Appetizers & Salads)', badge: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70' },
  { value: 2, short: '2nd Course', label: '2nd Course (Mains & Entrees)', badge: 'bg-[#FDF0EC] text-[#B54220] border-[#D95D39]/30 dark:bg-[#D95D39]/20 dark:text-[#F89C7F] dark:border-[#D95D39]/40' },
  { value: 3, short: '3rd Course', label: '3rd Course (Desserts)', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70' },
  { value: 4, short: '4th Course', label: '4th Course (Specials / After-Dinner)', badge: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800/70' },
];

const getCourseMeta = (val) =>
  COURSE_OPTIONS.find((c) => c.value === Number(val)) || COURSE_OPTIONS[2];

const REPORT_GROUPS = [
  { id: 'appetizers', label: 'Appetizers & Starters', badge: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70' },
  { id: 'mains', label: 'Mains & Wood-Fired', badge: 'bg-[#FDF0EC] text-[#B54220] border-[#D95D39]/30 dark:bg-[#D95D39]/20 dark:text-[#F89C7F] dark:border-[#D95D39]/40' },
  { id: 'drinks', label: 'Drinks & Wine Bar', badge: 'bg-stone-100 text-stone-700 border-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700' },
  { id: 'desserts', label: 'Desserts', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70' },
];

const getGroupMeta = (id) =>
  REPORT_GROUPS.find((g) => g.id === id) || REPORT_GROUPS[1];

export default function CategoriesView({
  categories,
  settings,
  onRefresh,
  showToast,
}) {
  const sortMode = settings?.category_sort_mode || 'custom';

  // Drag state
  const [dragState, setDragState] = useState(null); // { type: 'top'|'sub', id, parentId }
  const [dragOverId, setDragOverId] = useState(null);

  // Add / Edit modal state
  const [modalCat, setModalCat] = useState(null);
  // Delete confirmation modal
  const [confirmDelete, setConfirmDelete] = useState(null);

  const totalSubcategories = categories.reduce(
    (sum, c) => sum + (c.subcategories?.length || 0),
    0
  );

  const handleSortModeChange = async (mode) => {
    try {
      await backofficeApi.reorderCategories({ sort_mode: mode });
      await onRefresh();
      showToast(
        mode === 'alphabetical'
          ? 'POS categories set to Alphabetical (A–Z) order'
          : 'POS categories set to Custom Drag & Drop order'
      );
    } catch (err) {
      showToast(err.message);
    }
  };

  const commitOrder = async (orderedIds, parentId = null) => {
    try {
      await backofficeApi.reorderCategories({
        sort_mode: 'custom',
        parent_id: parentId,
        ordered_ids: orderedIds,
      });
      await onRefresh();
      showToast('Category order updated — synced live to POS tablets');
    } catch (err) {
      showToast(err.message);
    }
  };

  const moveItemInList = async (list, index, direction, parentId = null) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const next = [...list];
    const [moved] = next.splice(index, 1);
    next.splice(targetIdx, 0, moved);
    await commitOrder(
      next.map((c) => c.id),
      parentId
    );
  };

  const handleDropOnCategory = async (targetCat, list, parentId = null) => {
    if (!dragState) return;
    const sameLevel =
      (parentId === null && dragState.type === 'top') ||
      (parentId !== null &&
        dragState.type === 'sub' &&
        dragState.parentId === parentId);

    if (!sameLevel || dragState.id === targetCat.id) {
      setDragState(null);
      setDragOverId(null);
      return;
    }

    const fromIdx = list.findIndex((c) => c.id === dragState.id);
    const toIdx = list.findIndex((c) => c.id === targetCat.id);
    if (fromIdx === -1 || toIdx === -1) return;

    const next = [...list];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);

    setDragState(null);
    setDragOverId(null);
    await commitOrder(
      next.map((c) => c.id),
      parentId
    );
  };

  const openCreateCategory = (parent = null) => {
    setModalCat({
      isNew: true,
      name: '',
      isSubcategory: Boolean(parent),
      parent_id: parent ? parent.id : categories[0]?.id || '',
      report_group: parent ? parent.report_group : 'mains',
      default_course: parent != null ? parent.default_course ?? 2 : 2,
    });
  };

  const openEditCategory = (cat) => {
    setModalCat({
      isNew: false,
      id: cat.id,
      name: cat.name,
      isSubcategory: Boolean(cat.parent_id),
      parent_id: cat.parent_id || '',
      report_group: cat.report_group || 'mains',
      default_course: cat.default_course ?? 2,
      hasSubcategories: (cat.subcategories?.length || 0) > 0,
    });
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (!modalCat || !modalCat.name.trim()) return;
    try {
      if (modalCat.isNew) {
        await backofficeApi.createCategory({
          name: modalCat.name.trim(),
          parent_id: modalCat.isSubcategory ? Number(modalCat.parent_id) : null,
          report_group: modalCat.report_group,
          default_course: Number(modalCat.default_course),
        });
        showToast(
          modalCat.isSubcategory
            ? `Added subcategory "${modalCat.name.trim()}"`
            : `Added category "${modalCat.name.trim()}"`
        );
      } else {
        await backofficeApi.updateCategory(modalCat.id, {
          name: modalCat.name.trim(),
          report_group: modalCat.report_group,
          default_course: Number(modalCat.default_course),
          parent_id: modalCat.isSubcategory ? Number(modalCat.parent_id) : null,
          clear_parent: !modalCat.isSubcategory,
        });
        showToast(`Updated "${modalCat.name.trim()}"`);
      }
      setModalCat(null);
      await onRefresh();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    try {
      await backofficeApi.deleteCategory(confirmDelete.id);
      showToast(`Deleted "${confirmDelete.name}"`);
      setConfirmDelete(null);
      await onRefresh();
    } catch (err) {
      showToast(err.message);
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E2DA] bg-white px-6 py-4 dark:border-[#2B2724] dark:bg-[#1A1816]">
        <div>
          <h1 className="font-display text-xl font-bold text-stone-900 dark:text-stone-100">
            Categories &amp; Subcategories
          </h1>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Organize menu groups, nest subcategories (e.g., Alcohol → Vodka), and control POS display order
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* POS Display Order Mode Toggle */}
          <div className="flex items-center rounded-xl bg-[#F0EEE8] p-1 dark:bg-[#121110]">
            <button
              type="button"
              onClick={() => handleSortModeChange('custom')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                sortMode === 'custom'
                  ? 'bg-white text-stone-900 shadow-xs dark:bg-[#262320] dark:text-stone-100'
                  : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
              }`}
            >
              <ListOrdered className="h-3.5 w-3.5" />
              <span>Custom Order</span>
            </button>
            <button
              type="button"
              onClick={() => handleSortModeChange('alphabetical')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                sortMode === 'alphabetical'
                  ? 'bg-white text-stone-900 shadow-xs dark:bg-[#262320] dark:text-stone-100'
                  : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
              }`}
            >
              <ArrowDownAZ className="h-3.5 w-3.5" />
              <span>Alphabetical (A–Z)</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => openCreateCategory(null)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#D95D39] px-4 py-2 text-xs font-bold text-white shadow-md shadow-[#D95D39]/25 hover:bg-[#C24D2B] transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>New Category</span>
          </button>
        </div>
      </header>

      {/* Live POS Pill Order Preview Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E2DA] bg-[#FAF9F6] px-6 py-3 dark:border-[#2B2724] dark:bg-[#151412]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mr-1">
            POS Pill Preview:
          </span>
          <span className="rounded-lg bg-[#1C1917] px-2.5 py-1 text-[11px] font-semibold text-white dark:bg-[#D95D39]">
            All Items
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-600 dark:border-[#2B2724] dark:bg-[#1A1816] dark:text-stone-300">
            <Sparkles className="h-3 w-3 text-[#D95D39]" />
            Popular
          </span>
          {categories.map((cat) => (
            <span
              key={cat.id}
              className="rounded-lg border border-[#E5E2DA] bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-700 dark:border-[#2B2724] dark:bg-[#1A1816] dark:text-stone-200"
            >
              {cat.name}
              {cat.subcategories?.length > 0 && (
                <span className="ml-1 text-[10px] text-[#D95D39]">
                  ({cat.subcategories.length})
                </span>
              )}
            </span>
          ))}
        </div>

        <span className="text-xs font-medium text-stone-500 dark:text-stone-400">
          {categories.length} categories • {totalSubcategories} subcategories
        </span>
      </div>

      {/* Main Drag-and-Drop Hierarchy List */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-4xl space-y-4">
          {sortMode === 'alphabetical' ? (
            <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
              <span>
                <strong>Alphabetical (A–Z) mode is active.</strong> Categories and subcategories sort automatically on all POS tablets.
              </span>
              <button
                type="button"
                onClick={() => handleSortModeChange('custom')}
                className="font-bold underline cursor-pointer shrink-0 ml-3"
              >
                Switch to Custom Drag &amp; Drop
              </button>
            </div>
          ) : (
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Drag cards by their handle (or use the up/down arrows) to rearrange how categories and subcategories appear on your Android POS tablets.
            </p>
          )}

          {categories.map((cat, idx) => {
            const gMeta = getGroupMeta(cat.report_group);
            const cMeta = getCourseMeta(cat.default_course);
            const isDragOver = dragOverId === `top-${cat.id}`;
            return (
              <div
                key={cat.id}
                draggable={sortMode === 'custom'}
                onDragStart={(e) => {
                  e.stopPropagation();
                  setDragState({ type: 'top', id: cat.id, parentId: null });
                }}
                onDragOver={(e) => {
                  if (sortMode !== 'custom' || dragState?.type !== 'top') return;
                  e.preventDefault();
                  setDragOverId(`top-${cat.id}`);
                }}
                onDragLeave={() => {
                  if (dragOverId === `top-${cat.id}`) setDragOverId(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  handleDropOnCategory(cat, categories, null);
                }}
                onDragEnd={() => {
                  setDragState(null);
                  setDragOverId(null);
                }}
                className={`overflow-hidden rounded-2xl border bg-white shadow-2xs transition-all dark:bg-[#1A1816] ${
                  isDragOver
                    ? 'border-[#D95D39] ring-2 ring-[#D95D39]/30 scale-[1.005]'
                    : 'border-[#E5E2DA] dark:border-[#2B2724]'
                }`}
              >
                {/* Parent Category Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        sortMode === 'custom'
                          ? 'cursor-grab active:cursor-grabbing bg-[#FAF9F6] text-stone-400 hover:text-stone-700 dark:bg-[#121110] dark:text-stone-500 dark:hover:text-stone-200'
                          : 'bg-transparent text-stone-300 dark:text-stone-700'
                      }`}
                      title={
                        sortMode === 'custom'
                          ? 'Drag to reorder category'
                          : 'Switch to Custom Order to drag'
                      }
                    >
                      <GripVertical className="h-4 w-4" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] font-bold text-stone-400">
                          #{idx + 1}
                        </span>
                        <h2 className="font-display text-base font-bold text-stone-900 dark:text-stone-100">
                          {cat.name}
                        </h2>
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${cMeta.badge}`}
                        >
                          {cMeta.short}
                        </span>
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${gMeta.badge}`}
                        >
                          {gMeta.label}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                        {cat.item_count} total menu items •{' '}
                        {cat.subcategories?.length || 0} subcategories
                      </p>
                    </div>
                  </div>

                  {/* Row Actions */}
                  <div className="flex items-center gap-1.5">
                    {sortMode === 'custom' && (
                      <div className="mr-1 inline-flex items-center rounded-lg border border-[#E5E2DA] bg-[#FAF9F6] p-0.5 dark:border-[#2B2724] dark:bg-[#121110]">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveItemInList(categories, idx, -1, null)}
                          title="Move Up"
                          className="flex h-7 w-7 items-center justify-center rounded-md text-stone-600 hover:bg-white disabled:opacity-30 dark:text-stone-300 dark:hover:bg-[#22201D] cursor-pointer"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === categories.length - 1}
                          onClick={() => moveItemInList(categories, idx, 1, null)}
                          title="Move Down"
                          className="flex h-7 w-7 items-center justify-center rounded-md text-stone-600 hover:bg-white disabled:opacity-30 dark:text-stone-300 dark:hover:bg-[#22201D] cursor-pointer"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => openCreateCategory(cat)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:border-[#D95D39] hover:text-[#D95D39] dark:border-[#2B2724] dark:bg-[#22201D] dark:text-stone-200 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Subcategory</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditCategory(cat)}
                      title="Edit Category"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E2DA] bg-white text-stone-600 hover:border-[#D95D39] hover:text-[#D95D39] dark:border-[#2B2724] dark:bg-[#151412] dark:text-stone-300 cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setConfirmDelete(cat)}
                      title="Delete Category"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E2DA] bg-white text-stone-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 dark:border-[#2B2724] dark:bg-[#151412] dark:text-stone-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Nested Subcategories Section */}
                {cat.subcategories && cat.subcategories.length > 0 && (
                  <div className="border-t border-[#F0EEE8] bg-[#FAF9F6]/80 px-5 py-3 dark:border-[#262320] dark:bg-[#141311] space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                      <span>Subcategories inside {cat.name}</span>
                      <span>
                        {sortMode === 'custom'
                          ? 'Drag to reorder subcategories'
                          : 'Sorted A–Z'}
                      </span>
                    </div>

                    {cat.subcategories.map((sub, subIdx) => {
                      const isSubOver = dragOverId === `sub-${sub.id}`;
                      const subCourseMeta = getCourseMeta(sub.default_course);
                      return (
                        <div
                          key={sub.id}
                          draggable={sortMode === 'custom'}
                          onDragStart={(e) => {
                            e.stopPropagation();
                            setDragState({
                              type: 'sub',
                              id: sub.id,
                              parentId: cat.id,
                            });
                          }}
                          onDragOver={(e) => {
                            if (
                              sortMode !== 'custom' ||
                              dragState?.type !== 'sub' ||
                              dragState?.parentId !== cat.id
                            )
                              return;
                            e.preventDefault();
                            e.stopPropagation();
                            setDragOverId(`sub-${sub.id}`);
                          }}
                          onDragLeave={(e) => {
                            e.stopPropagation();
                            if (dragOverId === `sub-${sub.id}`) setDragOverId(null);
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleDropOnCategory(sub, cat.subcategories, cat.id);
                          }}
                          onDragEnd={() => {
                            setDragState(null);
                            setDragOverId(null);
                          }}
                          className={`flex items-center justify-between gap-3 rounded-xl border bg-white px-3.5 py-2.5 transition-all dark:bg-[#1A1816] ${
                            isSubOver
                              ? 'border-[#D95D39] ring-2 ring-[#D95D39]/25'
                              : 'border-[#E5E2DA] dark:border-[#2B2724]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <CornerDownRight className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                            {sortMode === 'custom' && (
                              <GripVertical className="h-3.5 w-3.5 text-stone-400 cursor-grab shrink-0" />
                            )}
                            <span className="text-sm font-semibold text-stone-800 dark:text-stone-100 truncate">
                              {sub.name}
                            </span>
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap ${subCourseMeta.badge}`}
                            >
                              {subCourseMeta.short}
                            </span>
                            <span className="rounded-md bg-stone-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-stone-500 dark:bg-[#262320] dark:text-stone-400">
                              {sub.direct_item_count} items
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {sortMode === 'custom' && (
                              <div className="mr-1 inline-flex items-center rounded-lg border border-[#E5E2DA] bg-[#FAF9F6] p-0.5 dark:border-[#2B2724] dark:bg-[#121110]">
                                <button
                                  type="button"
                                  disabled={subIdx === 0}
                                  onClick={() =>
                                    moveItemInList(
                                      cat.subcategories,
                                      subIdx,
                                      -1,
                                      cat.id
                                    )
                                  }
                                  title="Move Subcategory Up"
                                  className="flex h-6 w-6 items-center justify-center rounded text-stone-600 hover:bg-white disabled:opacity-30 dark:text-stone-300 cursor-pointer"
                                >
                                  <ArrowUp className="h-3 w-3" />
                                </button>
                                <button
                                  type="button"
                                  disabled={subIdx === cat.subcategories.length - 1}
                                  onClick={() =>
                                    moveItemInList(
                                      cat.subcategories,
                                      subIdx,
                                      1,
                                      cat.id
                                    )
                                  }
                                  title="Move Subcategory Down"
                                  className="flex h-6 w-6 items-center justify-center rounded text-stone-600 hover:bg-white disabled:opacity-30 dark:text-stone-300 cursor-pointer"
                                >
                                  <ArrowDown className="h-3 w-3" />
                                </button>
                              </div>
                            )}

                            <button
                              type="button"
                              onClick={() => openEditCategory(sub)}
                              title="Edit Subcategory"
                              className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#E5E2DA] bg-white text-stone-600 hover:border-[#D95D39] hover:text-[#D95D39] dark:border-[#2B2724] dark:bg-[#151412] dark:text-stone-300 cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDelete(sub)}
                              title="Delete Subcategory"
                              className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#E5E2DA] bg-white text-stone-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 dark:border-[#2B2724] dark:bg-[#151412] dark:text-stone-400 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Add / Edit Category Modal */}
      {modalCat && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/55 p-4 backdrop-blur-[2px]"
          onClick={() => setModalCat(null)}
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-label={modalCat.isNew ? 'Create category' : 'Edit category'}
            onSubmit={handleSaveCategory}
            className="w-full max-w-md overflow-hidden rounded-3xl border border-[#E5E2DA] bg-white shadow-2xl dark:border-[#2B2724] dark:bg-[#1A1816]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E5E2DA] bg-[#FAF9F6] px-6 py-4 dark:border-[#2B2724] dark:bg-[#151412]">
              <div className="flex items-center gap-2.5">
                <FolderTree className="h-4 w-4 text-[#D95D39]" />
                <h2 className="font-display text-lg font-bold text-stone-900 dark:text-stone-100">
                  {modalCat.isNew
                    ? modalCat.isSubcategory
                      ? 'Add Subcategory'
                      : 'New Category'
                    : `Edit "${modalCat.name}"`}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setModalCat(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E2DA] text-stone-500 hover:bg-stone-100 dark:border-[#2B2724] dark:text-stone-400 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-6">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                  Name
                </label>
                <input
                  type="text"
                  required
                  value={modalCat.name}
                  onChange={(e) =>
                    setModalCat((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder={
                    modalCat.isSubcategory
                      ? 'e.g., Vodka, Red Wine, Cocktails'
                      : 'e.g., Alcohol, Pasta, Wood-Fired'
                  }
                  className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-semibold text-stone-900 focus:border-[#D95D39] focus:outline-none dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
                />
              </div>

              {/* Hierarchy Level */}
              {!modalCat.hasSubcategories && categories.length > 0 && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    Placement
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setModalCat((p) => ({ ...p, isSubcategory: false }))
                      }
                      className={`rounded-xl border py-2 text-xs font-semibold cursor-pointer ${
                        !modalCat.isSubcategory
                          ? 'border-[#D95D39] bg-[#FDF0EC] text-[#B54220] dark:bg-[#D95D39]/20 dark:text-[#F89C7F]'
                          : 'border-[#E5E2DA] text-stone-600 dark:border-[#2B2724] dark:text-stone-400'
                      }`}
                    >
                      Top-Level Category
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setModalCat((p) => ({
                          ...p,
                          isSubcategory: true,
                          parent_id:
                            p.parent_id ||
                            categories.find((c) => c.id !== p.id)?.id ||
                            '',
                        }))
                      }
                      className={`rounded-xl border py-2 text-xs font-semibold cursor-pointer ${
                        modalCat.isSubcategory
                          ? 'border-[#D95D39] bg-[#FDF0EC] text-[#B54220] dark:bg-[#D95D39]/20 dark:text-[#F89C7F]'
                          : 'border-[#E5E2DA] text-stone-600 dark:border-[#2B2724] dark:text-stone-400'
                      }`}
                    >
                      Subcategory
                    </button>
                  </div>
                </div>
              )}

              {/* Parent Category Dropdown */}
              {modalCat.isSubcategory && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    Parent Category
                  </label>
                  <select
                    required
                    value={modalCat.parent_id}
                    onChange={(e) => {
                      const pid = Number(e.target.value);
                      const parent = categories.find((c) => c.id === pid);
                      setModalCat((p) => ({
                        ...p,
                        parent_id: pid,
                        report_group: parent?.report_group || p.report_group,
                        default_course:
                          parent?.default_course != null
                            ? parent.default_course
                            : p.default_course,
                      }));
                    }}
                    className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3 py-2.5 text-xs font-semibold text-stone-800 dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
                  >
                    {categories
                      .filter((c) => c.id !== modalCat.id)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                  </select>
                </div>
              )}

              {/* POS Ticket Course Grouping */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                  Ticket Course Group (POS Separation Line)
                </label>
                <select
                  value={modalCat.default_course}
                  onChange={(e) =>
                    setModalCat((p) => ({
                      ...p,
                      default_course: Number(e.target.value),
                    }))
                  }
                  className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3 py-2.5 text-xs font-semibold text-stone-800 dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
                >
                  {COURSE_OPTIONS.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sales Report Group */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                  Sales Report Group (for Breakdown %)
                </label>
                <select
                  value={modalCat.report_group}
                  onChange={(e) =>
                    setModalCat((p) => ({ ...p, report_group: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3 py-2.5 text-xs font-semibold text-stone-800 dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
                >
                  {REPORT_GROUPS.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-[#E5E2DA] bg-[#FAF9F6] px-6 py-4 dark:border-[#2B2724] dark:bg-[#151412]">
              <button
                type="button"
                onClick={() => setModalCat(null)}
                className="rounded-xl border border-[#E5E2DA] bg-white px-4 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-50 dark:border-[#2B2724] dark:bg-[#1A1816] dark:text-stone-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#D95D39] px-5 py-2 text-xs font-bold text-white shadow-md shadow-[#D95D39]/25 hover:bg-[#C24D2B] cursor-pointer"
              >
                {modalCat.isNew ? 'Create' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/55 p-4 backdrop-blur-[2px]"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Confirm delete category"
            className="w-full max-w-md rounded-3xl border border-[#E5E2DA] bg-white p-6 shadow-2xl dark:border-[#2B2724] dark:bg-[#1A1816]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-stone-900 dark:text-stone-100">
                  Delete &ldquo;{confirmDelete.name}&rdquo;?
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-stone-500 dark:text-stone-400">
                  {confirmDelete.item_count > 0 ||
                  (confirmDelete.subcategories?.length || 0) > 0
                    ? `This will also remove ${
                        confirmDelete.subcategories?.length || 0
                      } subcategory(ies) and ${
                        confirmDelete.item_count
                      } menu item(s) inside it.`
                    : 'This category is currently empty and can be safely removed.'}
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="rounded-xl border border-[#E5E2DA] px-4 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-50 dark:border-[#2B2724] dark:text-stone-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

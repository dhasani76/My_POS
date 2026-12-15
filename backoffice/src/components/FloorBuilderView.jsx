import { useState } from 'react';
import {
  Plus,
  Trash2,
  Save,
  UploadCloud,
  Grid,
  Users,
  Circle,
  Square,
  RectangleHorizontal,
  Armchair,
  GripVertical,
  X,
  Layers,
} from 'lucide-react';
import { FLOORS, FLOOR_TABLES } from '../data/mockBackofficeData';

const SHAPE_OPTIONS = [
  { id: 'round', label: 'Round', icon: Circle },
  { id: 'square', label: 'Square', icon: Square },
  { id: 'rect', label: 'Long', icon: RectangleHorizontal },
  { id: 'booth', label: 'Booth', icon: Armchair },
];

export default function FloorBuilderView() {
  const [selectedFloorId, setSelectedFloorId] = useState('main');
  const [selectedTableId, setSelectedTableId] = useState('T04');
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [newFloorModalOpen, setNewFloorModalOpen] = useState(false);
  const [newTableModalOpen, setNewTableModalOpen] = useState(false);

  const currentFloor =
    FLOORS.find((f) => f.id === selectedFloorId) || FLOORS[0];
  const floorTables = FLOOR_TABLES.filter(
    (t) => t.floorId === selectedFloorId
  );
  const selectedTable =
    FLOOR_TABLES.find((t) => t.id === selectedTableId) || floorTables[0];

  return (
    <div className="flex h-full min-h-0 flex-1 overflow-hidden">
      {/* Main Blueprint Editor Area */}
      <section className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top Action Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E2DA] bg-white px-6 py-4 dark:border-[#2B2724] dark:bg-[#1A1816]">
          <div>
            <h1 className="font-display text-xl font-bold text-stone-900 dark:text-stone-100">
              Floors &amp; Tables Builder
            </h1>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Design dining rooms, configure seating capacity, and publish layouts to Android tablets
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setNewFloorModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100 dark:border-[#2B2724] dark:bg-[#22201D] dark:text-stone-200 dark:hover:bg-[#2C2926] cursor-pointer"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>New Floor</span>
            </button>

            <button
              type="button"
              onClick={() => setNewTableModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-900 bg-stone-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-stone-800 dark:border-[#3A3530] dark:bg-[#262320] dark:hover:bg-[#312D29] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>Add Table</span>
            </button>

            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#D95D39] px-4 py-2 text-xs font-bold text-white shadow-md shadow-[#D95D39]/25 hover:bg-[#C24D2B] transition-colors cursor-pointer"
            >
              <UploadCloud className="h-4 w-4" />
              <span>Publish to Tablets</span>
            </button>
          </div>
        </header>

        {/* Floor Tabs & Canvas Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E2DA] bg-[#FAF9F6] px-6 py-3 dark:border-[#2B2724] dark:bg-[#151412]">
          <div className="flex flex-wrap items-center gap-2">
            {FLOORS.map((floor) => {
              const active = floor.id === selectedFloorId;
              return (
                <button
                  key={floor.id}
                  type="button"
                  onClick={() => {
                    setSelectedFloorId(floor.id);
                    const first = FLOOR_TABLES.find(
                      (t) => t.floorId === floor.id
                    );
                    if (first) setSelectedTableId(first.id);
                  }}
                  className={`flex items-center gap-2 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'border-[#1C1917] bg-[#1C1917] text-white shadow-xs dark:border-[#D95D39] dark:bg-[#D95D39]'
                      : 'border-[#E5E2DA] bg-white text-stone-700 hover:bg-stone-50 dark:border-[#2B2724] dark:bg-[#1A1816] dark:text-stone-300 dark:hover:bg-[#22201D]'
                  }`}
                >
                  <span>{floor.name}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-stone-100 text-stone-500 dark:bg-[#262320] dark:text-stone-400'
                    }`}
                  >
                    {floor.tableCount}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="text-stone-500 dark:text-stone-400 font-medium">
              {currentFloor.tableCount} tables •{' '}
              <strong className="text-stone-800 dark:text-stone-200">
                {currentFloor.totalSeats} total seats
              </strong>
            </span>
            <button
              type="button"
              onClick={() => setSnapToGrid((s) => !s)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-semibold transition-colors cursor-pointer ${
                snapToGrid
                  ? 'border-[#D95D39]/40 bg-[#FDF0EC] text-[#B54220] dark:bg-[#D95D39]/20 dark:text-[#F89C7F]'
                  : 'border-[#E5E2DA] bg-white text-stone-500 dark:border-[#2B2724] dark:bg-[#1A1816] dark:text-stone-400'
              }`}
            >
              <Grid className="h-3.5 w-3.5" />
              <span>Snap Grid</span>
            </button>
          </div>
        </div>

        {/* Visual Blueprint Canvas */}
        <div className="blueprint-grid flex-1 overflow-y-auto p-6">
          <div className="mx-auto max-w-5xl space-y-5">
            {/* Architectural Landmark Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-stone-300 bg-white/80 px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-stone-500 backdrop-blur-xs dark:border-stone-700 dark:bg-[#1A1816]/80 dark:text-stone-400">
              <span>Floor Zone: {currentFloor.name}</span>
              <div className="flex flex-wrap items-center gap-2">
                {currentFloor.landmarks.map((lm) => (
                  <span
                    key={lm}
                    className="rounded-md bg-stone-200/70 px-2 py-0.5 text-[10px] text-stone-600 dark:bg-[#262320] dark:text-stone-300"
                  >
                    {lm}
                  </span>
                ))}
              </div>
            </div>

            {/* Editable Table Grid */}
            <div className="grid grid-cols-2 gap-5 md:grid-cols-3 xl:grid-cols-4">
              {floorTables.map((table) => {
                const isSelected = selectedTable.id === table.id;
                const isWide = table.shape === 'rect' || table.shape === 'booth';
                const spanClass = isWide ? 'col-span-2' : 'col-span-1';
                const shapeClass =
                  table.shape === 'round'
                    ? 'rounded-full w-full max-w-[144px] aspect-square mx-auto'
                    : table.shape === 'booth'
                    ? 'rounded-3xl min-h-[144px]'
                    : 'rounded-2xl min-h-[144px]';

                return (
                  <button
                    key={table.id}
                    type="button"
                    onClick={() => setSelectedTableId(table.id)}
                    className={`group relative flex flex-col items-center justify-between border-2 p-4 transition-all cursor-pointer ${spanClass} ${shapeClass} ${
                      isSelected
                        ? 'border-[#D95D39] bg-[#FDF0EC]/75 ring-4 ring-[#D95D39]/20 shadow-lg dark:bg-[#2C1B16]'
                        : 'border-[#D6D3CB] bg-white hover:border-stone-400 shadow-xs hover:shadow-md dark:border-[#34302C] dark:bg-[#1A1816] dark:hover:border-stone-500'
                    }`}
                  >
                    {/* Top drag hint */}
                    <div
                      className={`flex w-full items-center ${
                        table.shape === 'round'
                          ? 'justify-center gap-1'
                          : 'justify-between px-1'
                      }`}
                    >
                      <span className="font-mono text-[10px] font-semibold uppercase text-stone-400 whitespace-nowrap truncate">
                        {table.section}
                      </span>
                      <GripVertical className="h-3.5 w-3.5 shrink-0 text-stone-300 group-hover:text-stone-500 dark:text-stone-600 dark:group-hover:text-stone-400" />
                    </div>

                    {/* Table Label & Seats */}
                    <div className="text-center">
                      <div className="font-display text-lg font-bold text-stone-900 dark:text-stone-100 whitespace-nowrap">
                        {table.label}
                      </div>
                      <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-stone-600 whitespace-nowrap dark:bg-[#262320] dark:text-stone-300">
                        <Users className="h-3 w-3 shrink-0" />
                        <span>{table.seats} seats</span>
                      </div>
                    </div>

                    {/* Shape tag */}
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 dark:text-stone-500">
                      {table.shape}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Right Table Properties Inspector */}
      <aside className="flex h-full w-[340px] xl:w-[370px] shrink-0 flex-col justify-between border-l border-[#E5E2DA] bg-white p-6 dark:border-[#2B2724] dark:bg-[#1A1816] overflow-y-auto">
        <div className="space-y-5">
          <div className="flex items-center justify-between border-b border-[#F0EEE8] dark:border-[#262320] pb-4">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                Table Properties
              </span>
              <h2 className="mt-0.5 font-display text-xl font-bold text-stone-900 dark:text-stone-100">
                Edit {selectedTable.label}
              </h2>
            </div>
            <button
              type="button"
              title="Remove Table"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-400 dark:hover:bg-rose-950 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>

          {/* Table Name */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
              Table Name / Code
            </label>
            <input
              key={selectedTable.id + '-label'}
              type="text"
              defaultValue={selectedTable.label}
              className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-semibold text-stone-900 focus:border-[#D95D39] focus:bg-white focus:outline-none dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
            />
          </div>

          {/* Floor Assignment & Section */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                Floor / Zone
              </label>
              <select
                key={selectedTable.id + '-floor'}
                defaultValue={selectedTable.floorId}
                className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3 py-2.5 text-xs font-semibold text-stone-800 focus:border-[#D95D39] focus:outline-none dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
              >
                {FLOORS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                Section Label
              </label>
              <input
                key={selectedTable.id + '-section'}
                type="text"
                defaultValue={selectedTable.section}
                className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3 py-2.5 text-xs font-semibold text-stone-800 focus:border-[#D95D39] focus:outline-none dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
              />
            </div>
          </div>

          {/* Shape Picker */}
          <div>
            <label className="mb-2 block text-xs font-semibold text-stone-700 dark:text-stone-300">
              Table Shape
            </label>
            <div className="grid grid-cols-4 gap-2">
              {SHAPE_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = selectedTable.shape === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`flex flex-col items-center gap-1 rounded-xl border py-2.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'border-[#D95D39] bg-[#FDF0EC] text-[#B54220] dark:bg-[#D95D39]/20 dark:text-[#F89C7F]'
                        : 'border-[#E5E2DA] bg-[#FAF9F6] text-stone-600 hover:bg-stone-100 dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-400'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Seating Capacity */}
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                Seats
              </label>
              <input
                key={selectedTable.id + '-seats'}
                type="number"
                min={1}
                max={20}
                defaultValue={selectedTable.seats}
                className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3 py-2 font-mono text-sm font-bold text-stone-900 focus:border-[#D95D39] focus:outline-none dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                Min Party
              </label>
              <input
                key={selectedTable.id + '-min'}
                type="number"
                min={1}
                defaultValue={selectedTable.minParty}
                className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3 py-2 font-mono text-sm font-bold text-stone-900 focus:border-[#D95D39] focus:outline-none dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                Max Party
              </label>
              <input
                key={selectedTable.id + '-max'}
                type="number"
                min={1}
                defaultValue={selectedTable.maxParty}
                className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3 py-2 font-mono text-sm font-bold text-stone-900 focus:border-[#D95D39] focus:outline-none dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
              />
            </div>
          </div>

          {/* Floor Management Box */}
          <div className="rounded-2xl border border-[#E5E2DA] bg-[#FAF9F6] p-4 dark:border-[#2B2724] dark:bg-[#121110]">
            <div className="text-xs font-bold text-stone-800 dark:text-stone-200">
              Current Floor: {currentFloor.name}
            </div>
            <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
              {currentFloor.description}
            </p>
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                className="rounded-lg border border-[#E5E2DA] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-stone-700 hover:bg-stone-50 dark:border-[#2B2724] dark:bg-[#1A1816] dark:text-stone-300 cursor-pointer"
              >
                Rename Floor
              </button>
              <button
                type="button"
                className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-300 cursor-pointer"
              >
                Delete Floor
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-[#E5E2DA] dark:border-[#2B2724]">
          <button
            type="button"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1C1917] py-3 text-xs font-bold text-white hover:bg-stone-800 dark:bg-[#D95D39] dark:hover:bg-[#C24D2B] transition-colors cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>Save Table Changes</span>
          </button>
        </div>
      </aside>

      {/* Modal Preview: Add New Floor */}
      {newFloorModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/55 p-4 backdrop-blur-[2px]"
          onClick={() => setNewFloorModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Create new floor"
            className="w-full max-w-md rounded-3xl border border-[#E5E2DA] bg-white p-6 shadow-2xl dark:border-[#2B2724] dark:bg-[#1A1816]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-stone-900 dark:text-stone-100">
                Create New Floor / Zone
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setNewFloorModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E2DA] text-stone-500 hover:bg-stone-100 dark:border-[#2B2724] dark:text-stone-400 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                  Floor Name
                </label>
                <input
                  type="text"
                  placeholder="e.g., Private Wine Cellar"
                  className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-stone-900 focus:border-[#D95D39] focus:outline-none dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                  Description
                </label>
                <input
                  type="text"
                  placeholder="e.g., Downstairs private dining & tasting room"
                  className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-stone-900 focus:border-[#D95D39] focus:outline-none dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewFloorModalOpen(false)}
                className="rounded-xl border border-[#E5E2DA] px-4 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-50 dark:border-[#2B2724] dark:text-stone-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => setNewFloorModalOpen(false)}
                className="rounded-xl bg-[#D95D39] px-4 py-2 text-xs font-bold text-white hover:bg-[#C24D2B] cursor-pointer"
              >
                Create Floor
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Preview: Add New Table */}
      {newTableModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/55 p-4 backdrop-blur-[2px]"
          onClick={() => setNewTableModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Add new table"
            className="w-full max-w-md rounded-3xl border border-[#E5E2DA] bg-white p-6 shadow-2xl dark:border-[#2B2724] dark:bg-[#1A1816]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-stone-900 dark:text-stone-100">
                Add Table to {currentFloor.name}
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setNewTableModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E2DA] text-stone-500 hover:bg-stone-100 dark:border-[#2B2724] dark:text-stone-400 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    Table Label
                  </label>
                  <input
                    type="text"
                    defaultValue="T-11"
                    className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-semibold text-stone-900 dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    Seats
                  </label>
                  <input
                    type="number"
                    defaultValue={4}
                    className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2.5 font-mono text-sm font-bold text-stone-900 dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                  Shape
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {SHAPE_OPTIONS.map((opt, idx) => {
                    const Icon = opt.icon;
                    return (
                      <div
                        key={opt.id}
                        className={`flex flex-col items-center gap-1 rounded-xl border py-2 text-[11px] font-semibold ${
                          idx === 1
                            ? 'border-[#D95D39] bg-[#FDF0EC] text-[#B54220] dark:bg-[#D95D39]/20 dark:text-[#F89C7F]'
                            : 'border-[#E5E2DA] text-stone-600 dark:border-[#2B2724] dark:text-stone-400'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        <span>{opt.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewTableModalOpen(false)}
                className="rounded-xl border border-[#E5E2DA] px-4 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-50 dark:border-[#2B2724] dark:text-stone-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => setNewTableModalOpen(false)}
                className="rounded-xl bg-[#D95D39] px-4 py-2 text-xs font-bold text-white hover:bg-[#C24D2B] cursor-pointer"
              >
                Add to Floor
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

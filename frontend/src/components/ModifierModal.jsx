import { X, Plus, Minus, AlertTriangle, Check } from 'lucide-react';
import { useState } from 'react';

const COOK_TEMPS = ['Rare', 'Medium Rare', 'Medium', 'Medium Well', 'Well Done'];
const ADD_ONS = [
  { id: 'truffle', label: 'Extra Truffle Butter', price: 3.5 },
  { id: 'broccolini', label: 'Charred Broccolini Side', price: 6.0 },
  { id: 'sourdough', label: 'Grilled Sourdough', price: 2.0 },
  { id: 'sauce-side', label: 'Sauce on the Side', price: 0.0 },
];

export default function ModifierModal({ item, onClose }) {
  const [selectedTemp, setSelectedTemp] = useState('Medium Rare');
  const [selectedAddons, setSelectedAddons] = useState(['truffle']);
  const [qty, setQty] = useState(1);

  if (!item) return null;

  const toggleAddon = (id) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const addonsTotal = ADD_ONS.filter((a) => selectedAddons.includes(a.id)).reduce(
    (sum, a) => sum + a.price,
    0
  );
  const previewTotal = (item.price + addonsTotal) * qty;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/55 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Customize ${item.name}`}
        className="w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-2xl border border-[#E5E2DA] dark:bg-[#1A1816] dark:border-[#2E2A26]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E5E2DA] bg-[#FAF9F6] px-6 py-5 dark:border-[#2B2724] dark:bg-[#151412]">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-stone-200/80 px-2 py-0.5 font-mono text-[11px] font-semibold text-stone-600 dark:bg-[#262320] dark:text-stone-300">
                {item.sku}
              </span>
              <span className="text-xs font-medium text-stone-500 dark:text-stone-400">
                Prep {item.prepTime}
              </span>
            </div>
            <h2 className="mt-1.5 font-display text-xl font-bold text-stone-900 dark:text-stone-100">
              {item.name}
            </h2>
            <p className="mt-0.5 text-sm text-stone-500 dark:text-stone-400">
              {item.subtitle}
            </p>
          </div>

          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E5E2DA] bg-white text-stone-500 hover:bg-stone-100 hover:text-stone-800 dark:border-[#2B2724] dark:bg-[#1F1D1B] dark:text-stone-400 dark:hover:bg-[#292623] dark:hover:text-stone-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="max-h-[65vh] space-y-6 overflow-y-auto px-6 py-5">
          {/* Required Option Group */}
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                Preparation / Style
              </h3>
              <span className="rounded-full bg-[#FDF0EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#C24D2B] dark:bg-[#D95D39]/20 dark:text-[#F48A69]">
                Required • Pick 1
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {COOK_TEMPS.map((temp) => {
                const active = selectedTemp === temp;
                return (
                  <button
                    key={temp}
                    type="button"
                    onClick={() => setSelectedTemp(temp)}
                    className={`rounded-xl px-3.5 py-2 text-sm font-medium transition-all cursor-pointer border ${
                      active
                        ? 'border-[#D95D39] bg-[#FDF0EC] text-[#B54220] shadow-xs dark:bg-[#D95D39]/20 dark:text-[#F89C7F]'
                        : 'border-[#E5E2DA] bg-white text-stone-700 hover:bg-stone-50 dark:border-[#2B2724] dark:bg-[#201E1B] dark:text-stone-300 dark:hover:bg-[#282522]'
                    }`}
                  >
                    {temp}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Add-ons */}
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                Modifiers &amp; Add-Ons
              </h3>
              <span className="text-xs font-medium text-stone-500 dark:text-stone-400">
                Optional
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {ADD_ONS.map((addon) => {
                const checked = selectedAddons.includes(addon.id);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => toggleAddon(addon.id)}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                      checked
                        ? 'border-[#D95D39] bg-[#FDF0EC]/60 dark:bg-[#D95D39]/15'
                        : 'border-[#E5E2DA] bg-white hover:bg-stone-50 dark:border-[#2B2724] dark:bg-[#201E1B] dark:hover:bg-[#282522]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                          checked
                            ? 'border-[#D95D39] bg-[#D95D39] text-white'
                            : 'border-stone-300 bg-white dark:border-stone-600 dark:bg-[#151412]'
                        }`}
                      >
                        {checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      </span>
                      <span className="text-sm font-medium text-stone-800 dark:text-stone-200">
                        {addon.label}
                      </span>
                    </div>
                    <span className="font-mono text-xs font-semibold text-stone-500 dark:text-stone-400 tabular-nums">
                      {addon.price > 0 ? `+$${addon.price.toFixed(2)}` : 'Free'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Kitchen Note */}
          <div>
            <label className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-stone-900 dark:text-stone-100">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              Kitchen Note / Allergy Alert
            </label>
            <input
              type="text"
              placeholder="e.g., Nut allergy, serve with course 2, split plate..."
              className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 focus:border-[#D95D39] focus:bg-white focus:outline-none dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100 dark:placeholder:text-stone-500"
            />
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between gap-4 border-t border-[#E5E2DA] bg-[#FAF9F6] px-6 py-4 dark:border-[#2B2724] dark:bg-[#151412]">
          <div className="flex items-center gap-2 rounded-xl border border-[#E5E2DA] bg-white p-1 dark:border-[#2B2724] dark:bg-[#1F1D1B]">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-[#2A2724] cursor-pointer"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-8 text-center font-mono text-base font-bold text-stone-900 dark:text-stone-100 tabular-nums">
              {qty}
            </span>
            <button
              type="button"
              onClick={() => setQty((q) => q + 1)}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-[#2A2724] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex flex-1 items-center justify-between rounded-xl bg-[#D95D39] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-[#D95D39]/25 hover:bg-[#C24D2B] transition-colors cursor-pointer"
          >
            <span>Add to Order</span>
            <span className="font-mono text-base font-bold tabular-nums">
              ${previewTotal.toFixed(2)}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

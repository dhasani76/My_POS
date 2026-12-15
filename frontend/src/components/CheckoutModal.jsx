import { useState } from 'react';
import {
  X,
  CreditCard,
  Banknote,
  Gift,
  Split,
  Delete,
  Printer,
  CheckCircle2,
  Smartphone,
} from 'lucide-react';

const TIP_OPTIONS = [
  { label: 'No Tip', pct: 0 },
  { label: '15%', pct: 0.15 },
  { label: '18%', pct: 0.18 },
  { label: '20%', pct: 0.2 },
  { label: '25%', pct: 0.25 },
];

const PAYMENT_METHODS = [
  { id: 'card', label: 'Card / Tap', icon: CreditCard },
  { id: 'cash', label: 'Cash', icon: Banknote },
  { id: 'mobile', label: 'Apple / Google Pay', icon: Smartphone },
  { id: 'gift', label: 'Gift Card', icon: Gift },
];

const KEYPAD = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'back'];

export default function CheckoutModal({ open, subtotal, tax, onClose }) {
  const [tipPct, setTipPct] = useState(0.18);
  const [method, setMethod] = useState('card');
  const [splitMode, setSplitMode] = useState('full');

  if (!open) return null;

  const baseTotal = subtotal + tax;
  const tipAmount = subtotal * tipPct;
  const grandTotal = baseTotal + tipAmount;
  const displayDue = splitMode === 'equal' ? grandTotal / 3 : grandTotal;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Checkout payment"
        className="grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-3xl bg-white shadow-2xl border border-[#E5E2DA] dark:bg-[#1A1816] dark:border-[#2E2A26] md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left Column: Bill Breakdown & Tip */}
        <div className="flex flex-col justify-between border-b border-[#E5E2DA] bg-[#FAF9F6] p-6 dark:border-[#2B2724] dark:bg-[#151412] md:col-span-5 md:border-r md:border-b-0">
          <div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                Cibo e Vino • Order #1048
              </span>
              <h2 className="mt-0.5 font-display text-xl font-bold text-stone-900 dark:text-stone-100">
                Table 04 • 3 Guests
              </h2>
            </div>

            {/* Split Check Tabs */}
            <div className="mt-5">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                <Split className="h-3.5 w-3.5" />
                Check Split
              </div>
              <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-stone-200/70 p-1 dark:bg-[#121110]">
                {[
                  { id: 'full', label: 'Full Check' },
                  { id: 'equal', label: 'Split ÷ 3' },
                  { id: 'seat', label: 'By Seat' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSplitMode(opt.id)}
                    className={`rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer ${
                      splitMode === opt.id
                        ? 'bg-white text-stone-900 shadow-xs dark:bg-[#262320] dark:text-stone-100'
                        : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Tip Presets */}
            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  Gratuity
                </span>
                <span className="font-mono text-xs font-semibold text-stone-700 dark:text-stone-300 tabular-nums">
                  +${tipAmount.toFixed(2)}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {TIP_OPTIONS.map((t) => {
                  const active = tipPct === t.pct;
                  return (
                    <button
                      key={t.label}
                      type="button"
                      onClick={() => setTipPct(t.pct)}
                      className={`rounded-xl border py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'border-[#D95D39] bg-[#FDF0EC] text-[#B54220] dark:bg-[#D95D39]/20 dark:text-[#F89C7F]'
                          : 'border-[#E5E2DA] bg-white text-stone-700 hover:bg-stone-50 dark:border-[#2B2724] dark:bg-[#1F1D1B] dark:text-stone-300 dark:hover:bg-[#282522]'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Totals Summary Card */}
            <div className="mt-6 space-y-2.5 rounded-2xl border border-[#E5E2DA] bg-white p-4 text-sm dark:border-[#2B2724] dark:bg-[#1A1816]">
              <div className="flex justify-between text-stone-600 dark:text-stone-400">
                <span>Subtotal (5 items)</span>
                <span className="font-mono tabular-nums">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-stone-600 dark:text-stone-400">
                <span>Sales Tax (8.25%)</span>
                <span className="font-mono tabular-nums">${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-stone-600 dark:text-stone-400">
                <span>Tip ({Math.round(tipPct * 100)}%)</span>
                <span className="font-mono tabular-nums">${tipAmount.toFixed(2)}</span>
              </div>
              <div className="border-t border-dashed border-[#E5E2DA] dark:border-[#332F2C] pt-2.5 flex items-baseline justify-between">
                <span className="font-semibold text-stone-900 dark:text-stone-100">
                  {splitMode === 'equal' ? 'Per Guest (1 of 3)' : 'Total Due'}
                </span>
                <span className="font-mono text-2xl font-bold text-stone-900 dark:text-stone-50 tabular-nums">
                  ${displayDue.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#E5E2DA] bg-white py-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 dark:border-[#2B2724] dark:bg-[#1F1D1B] dark:text-stone-300 dark:hover:bg-[#282522] cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              Print Check
            </button>
          </div>
        </div>

        {/* Right Column: Payment Methods & Tender Keypad */}
        <div className="flex flex-col justify-between p-6 md:col-span-7">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-stone-900 dark:text-stone-100">
                Select Payment Method
              </h3>
              <button
                type="button"
                aria-label="Close checkout modal"
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5E2DA] text-stone-500 hover:bg-stone-100 dark:border-[#2B2724] dark:text-stone-400 dark:hover:bg-[#24211E] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {PAYMENT_METHODS.map((pm) => {
                const Icon = pm.icon;
                const active = method === pm.id;
                return (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setMethod(pm.id)}
                    className={`flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-[#D95D39] bg-[#FDF0EC]/70 text-[#9A3412] shadow-xs dark:bg-[#D95D39]/20 dark:text-[#F89C7F]'
                        : 'border-[#E5E2DA] bg-white text-stone-700 hover:bg-stone-50 dark:border-[#2B2724] dark:bg-[#201E1B] dark:text-stone-300 dark:hover:bg-[#282522]'
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                        active
                          ? 'bg-[#D95D39] text-white'
                          : 'bg-stone-100 text-stone-600 dark:bg-[#2B2724] dark:text-stone-300'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-semibold">{pm.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tender Input + Quick Cash Pills */}
            <div className="mt-5 rounded-2xl border border-[#E5E2DA] bg-[#FAF9F6] p-4 dark:border-[#2B2724] dark:bg-[#121110]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  Amount Tendered
                </span>
                <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  Change Due: <strong className="font-mono">$0.00</strong>
                </span>
              </div>
              <div className="mt-1.5 font-mono text-3xl font-bold text-stone-900 dark:text-stone-50 tabular-nums">
                ${displayDue.toFixed(2)}
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {['Exact', '$150.00', '$160.00', '$200.00'].map((pill, idx) => (
                  <span
                    key={pill}
                    className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold ${
                      idx === 0
                        ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-900'
                        : 'border-[#E5E2DA] bg-white text-stone-700 dark:border-[#2B2724] dark:bg-[#1F1D1B] dark:text-stone-300'
                    }`}
                  >
                    {pill}
                  </span>
                ))}
              </div>
            </div>

            {/* Touch Keypad Visual */}
            <div className="mt-4 grid grid-cols-3 gap-2">
              {KEYPAD.map((key) => (
                <button
                  key={key}
                  type="button"
                  className="flex h-11 items-center justify-center rounded-xl border border-[#E5E2DA] bg-white font-mono text-base font-semibold text-stone-800 hover:bg-stone-50 active:scale-[0.98] dark:border-[#2B2724] dark:bg-[#201E1B] dark:text-stone-100 dark:hover:bg-[#2A2724] transition cursor-pointer"
                >
                  {key === 'back' ? (
                    <Delete className="h-4 w-4 text-stone-600 dark:text-stone-400" />
                  ) : (
                    key
                  )}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#D95D39] py-3.5 text-base font-semibold text-white shadow-lg shadow-[#D95D39]/25 hover:bg-[#C24D2B] transition-colors cursor-pointer"
          >
            <CheckCircle2 className="h-5 w-5" />
            <span>Complete Payment • ${displayDue.toFixed(2)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

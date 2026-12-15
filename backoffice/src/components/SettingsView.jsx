import {
  Save,
  Tablet,
  Printer,
  QrCode,
  CheckCircle2,
  Wine,
} from 'lucide-react';
import { CONNECTED_DEVICES } from '../data/mockBackofficeData';

export default function SettingsView() {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E2DA] bg-white px-6 py-4 dark:border-[#2B2724] dark:bg-[#1A1816]">
        <div>
          <h1 className="font-display text-xl font-bold text-stone-900 dark:text-stone-100">
            Settings &amp; Connected Devices
          </h1>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Restaurant profile, taxes, gratuity presets, and Android tablet pairing
          </p>
        </div>

        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#D95D39] px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-[#D95D39]/25 hover:bg-[#C24D2B] cursor-pointer"
        >
          <Save className="h-4 w-4" />
          <span>Save Settings</span>
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Left: Restaurant Profile & Tax */}
          <div className="space-y-6 xl:col-span-7">
            <div className="rounded-2xl border border-[#E5E2DA] bg-white p-6 shadow-2xs dark:border-[#2B2724] dark:bg-[#1A1816]">
              <div className="flex items-center gap-3 pb-4 border-b border-[#F0EEE8] dark:border-[#262320]">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#C84B31] to-[#8C2430] text-white">
                  <Wine className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-stone-900 dark:text-stone-100">
                    Restaurant Identity
                  </h2>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    Appears on tablet lock screens and guest receipts
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    Restaurant Name
                  </label>
                  <input
                    type="text"
                    defaultValue="Cibo e Vino"
                    className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-semibold text-stone-900 dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    Subtitle / Tagline
                  </label>
                  <input
                    type="text"
                    defaultValue="Cucina & Enoteca"
                    className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-stone-900 dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    Street Address
                  </label>
                  <input
                    type="text"
                    defaultValue="214 Mercer Street, New York, NY 10012"
                    className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-stone-900 dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E5E2DA] bg-white p-6 shadow-2xs dark:border-[#2B2724] dark:bg-[#1A1816]">
              <h2 className="font-display text-base font-bold text-stone-900 dark:text-stone-100">
                Tax, Gratuity &amp; Receipt Footer
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    Sales Tax Rate (%)
                  </label>
                  <input
                    type="text"
                    defaultValue="8.25"
                    className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2.5 font-mono text-sm font-bold text-stone-900 dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    Tip Presets
                  </label>
                  <input
                    type="text"
                    defaultValue="15%, 18%, 20%, 25%"
                    className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2.5 font-mono text-sm text-stone-900 dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    Guest Receipt Footer
                  </label>
                  <input
                    type="text"
                    defaultValue="Grazie mille! Follow us @ciboevino • Wine club memberships available."
                    className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-stone-900 dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right: Paired Android Tablets & Printers */}
          <div className="space-y-6 xl:col-span-5">
            <div className="rounded-2xl border border-[#E5E2DA] bg-white p-6 shadow-2xs dark:border-[#2B2724] dark:bg-[#1A1816]">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-base font-bold text-stone-900 dark:text-stone-100">
                    Paired Android Tablets
                  </h2>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    Capacitor APK terminals synced to FastAPI
                  </p>
                </div>
                <button
                  type="button"
                  className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 dark:border-[#2B2724] dark:bg-[#22201D] dark:text-stone-200 cursor-pointer"
                >
                  <QrCode className="h-3.5 w-3.5" />
                  <span>Pair Tablet</span>
                </button>
              </div>

              <div className="mt-4 space-y-2.5">
                {CONNECTED_DEVICES.map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between rounded-xl border border-[#F0EEE8] bg-[#FAF9F6] p-3 dark:border-[#2B2724] dark:bg-[#121110]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Tablet className="h-4 w-4 text-stone-500 shrink-0" />
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-stone-900 dark:text-stone-100">
                          {d.name}
                        </div>
                        <div className="truncate text-[11px] text-stone-400">
                          {d.type}
                        </div>
                      </div>
                    </div>
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E5E2DA] bg-white p-6 shadow-2xs dark:border-[#2B2724] dark:bg-[#1A1816]">
              <h2 className="font-display text-base font-bold text-stone-900 dark:text-stone-100">
                Network Printers (LAN / ESC-POS)
              </h2>
              <div className="mt-4 space-y-2.5">
                {[
                  { name: 'Bar Receipt Printer', model: 'Epson TM-T88VII • 192.168.1.41' },
                  { name: 'Cucina Kitchen Pass', model: 'Star SP700 Impact • 192.168.1.42' },
                ].map((pr) => (
                  <div
                    key={pr.name}
                    className="flex items-center justify-between rounded-xl border border-[#F0EEE8] bg-[#FAF9F6] p-3 dark:border-[#2B2724] dark:bg-[#121110]"
                  >
                    <div className="flex items-center gap-2.5">
                      <Printer className="h-4 w-4 text-stone-500" />
                      <div>
                        <div className="text-xs font-bold text-stone-900 dark:text-stone-100">
                          {pr.name}
                        </div>
                        <div className="font-mono text-[11px] text-stone-400">
                          {pr.model}
                        </div>
                      </div>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      Ready
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

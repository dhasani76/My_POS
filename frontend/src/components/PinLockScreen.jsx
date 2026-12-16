import { useState, useEffect } from 'react';
import {
  Wine,
  Delete,
  Lock,
  Sun,
  Moon,
  Clock,
  Coffee,
  Check,
  Wifi,
  AlertCircle,
} from 'lucide-react';
import { posApi } from '../api';

const PIN_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'back'];

export default function PinLockScreen({
  roster,
  currentStaff,
  activeTablesCount,
  onUnlock,
  onRefreshRoster,
  darkMode,
  onToggleDarkMode,
}) {
  const [selectedStaff, setSelectedStaff] = useState(
    currentStaff || roster[0] || null
  );
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!selectedStaff && roster.length > 0) {
      setSelectedStaff(currentStaff || roster[0]);
    } else if (selectedStaff && roster.length > 0) {
      const updated = roster.find((m) => m.id === selectedStaff.id);
      if (updated) setSelectedStaff(updated);
    }
  }, [roster, currentStaff, selectedStaff]);

  const submitPin = async (enteredPin) => {
    setSubmitting(true);
    setError('');
    try {
      const staff = await posApi.pinLogin(enteredPin, selectedStaff?.id ?? null);
      setPin('');
      onUnlock(staff);
    } catch (err) {
      setError(err.message || 'Invalid PIN');
      setPin('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleKeyPress = (key) => {
    if (submitting) return;
    setError('');
    if (key === 'clear') {
      setPin('');
      return;
    }
    if (key === 'back') {
      setPin((prev) => prev.slice(0, -1));
      return;
    }
    if (pin.length >= 4) return;

    const nextPin = pin + key;
    setPin(nextPin);

    if (nextPin.length === 4) {
      setTimeout(() => submitPin(nextPin), 120);
    }
  };

  const handleTimeclock = async (action) => {
    if (!selectedStaff) return;
    setError('');
    setNotice('');
    try {
      const res = await posApi.timeclock(selectedStaff.id, action);
      setNotice(
        res.status === 'clocked_in'
          ? `${selectedStaff.short_name} clocked in`
          : res.status === 'clocked_out'
          ? `${selectedStaff.short_name} clocked out`
          : res.status === 'on_break'
          ? `${selectedStaff.short_name} started break`
          : res.status === 'on_shift'
          ? `${selectedStaff.short_name} back on shift`
          : `${selectedStaff.short_name} is already clocked in`
      );
      onRefreshRoster?.();
    } catch (err) {
      setError(err.message);
    }
  };

  const timeStr = now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
  const [clockPart, ampmPart] = timeStr.split(' ');
  const dateStr = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const onShiftCount = roster.filter((r) => r.status === 'On Shift').length;

  return (
    <div className="grid h-screen w-screen grid-cols-1 overflow-hidden bg-[#F6F5F1] text-[#1C1917] dark:bg-[#121110] dark:text-[#F5F3EF] lg:grid-cols-12">
      {/* LEFT PANEL: CIBO E VINO BRANDING & ON-SHIFT STAFF */}
      <section className="relative flex flex-col justify-between overflow-hidden bg-[#181412] p-8 text-stone-100 lg:col-span-7 lg:p-12">
        <div
          className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full opacity-25 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, #C84B31 0%, #6B1D24 55%, transparent 75%)',
          }}
        />
        <div
          className="pointer-events-none absolute -right-24 -bottom-28 h-96 w-96 rounded-full opacity-20 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, #9F2B38 0%, #451A1E 55%, transparent 75%)',
          }}
        />

        {/* Top Brand Identity */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C84B31] to-[#8C2430] text-white shadow-lg shadow-[#C84B31]/25">
              <Wine className="h-6 w-6 stroke-[2]" />
            </div>
            <div>
              <div className="font-brand text-3xl font-bold tracking-wide text-stone-50 leading-none">
                Cibo e Vino
              </div>
              <div className="mt-1 text-[11px] font-medium uppercase tracking-[0.22em] text-stone-400">
                Cucina &amp; Enoteca
              </div>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2 rounded-full border border-stone-700/70 bg-stone-900/60 px-3.5 py-1.5 text-xs font-medium text-stone-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span>Live API Connected</span>
          </div>
        </div>

        {/* Center Clock & Staff Roster */}
        <div className="relative z-10 my-8 flex flex-col gap-8">
          <div>
            <div className="font-mono text-5xl font-bold tracking-tight text-white tabular-nums sm:text-6xl">
              {clockPart}{' '}
              <span className="text-2xl font-medium text-stone-400">
                {ampmPart}
              </span>
            </div>
            <p className="mt-2 text-sm text-stone-400">
              {dateStr} • {activeTablesCount} Active Tables • {onShiftCount} Staff On Shift
            </p>
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-widest text-stone-400">
                Select Staff Member
              </span>
              <span className="text-xs text-stone-500">
                {onShiftCount} clocked in
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 max-h-[290px] overflow-y-auto pr-1">
              {roster.map((member) => {
                const isSelected = selectedStaff?.id === member.id;
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => {
                      setSelectedStaff(member);
                      setPin('');
                      setError('');
                      setNotice('');
                    }}
                    className={`flex items-center justify-between rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#D95D39] bg-stone-800/90 shadow-lg shadow-black/25'
                        : 'border-stone-800 bg-stone-900/55 hover:border-stone-700 hover:bg-stone-800/60'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border text-xs font-bold ${member.avatar_tone}`}
                      >
                        {member.initials}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate font-display text-sm font-bold text-stone-100">
                          {member.name}
                        </div>
                        <div className="truncate text-xs text-stone-400">
                          {member.role}
                        </div>
                      </div>
                    </div>

                    <div className="ml-2 flex flex-col items-end shrink-0">
                      {isSelected ? (
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#D95D39] text-white">
                          <Check className="h-3.5 w-3.5 stroke-[3]" />
                        </span>
                      ) : (
                        <span className="rounded-md bg-stone-800 px-2 py-0.5 text-[10px] font-medium text-stone-400">
                          {member.status}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Terminal Info */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-stone-800 pt-5 text-xs text-stone-400">
          <div className="flex items-center gap-2">
            <Wifi className="h-3.5 w-3.5 text-emerald-400" />
            <span>Terminal #02 • FastAPI Live Sync</span>
          </div>
          <span className="font-mono text-stone-500">
            Dev PINs: Sofia 1111 • Elena 2222 • Marco 3333 • Luca 4444
          </span>
        </div>
      </section>

      {/* RIGHT PANEL: STAFF PIN PAD */}
      <section className="relative flex flex-col items-center justify-center p-6 sm:p-10 lg:col-span-5">
        <div className="absolute top-6 right-6 flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E5E2DA] bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 shadow-2xs hover:bg-stone-50 dark:border-[#2B2724] dark:bg-[#1B1917] dark:text-stone-200 dark:hover:bg-[#24211E] transition-colors cursor-pointer"
          >
            {darkMode ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" />
                <span>Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-stone-600" />
                <span>Dark Mode</span>
              </>
            )}
          </button>
        </div>

        <div className="w-full max-w-[360px]">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1C1917] text-base font-bold text-amber-200 shadow-md dark:bg-[#26221F] dark:border dark:border-[#36312D]">
              {selectedStaff?.initials || 'CV'}
            </div>
            <h1 className="mt-3.5 font-display text-xl font-bold text-stone-900 dark:text-stone-50">
              {selectedStaff?.name || 'Staff Sign In'}
            </h1>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-stone-500 dark:text-stone-400">
              <Lock className="h-3 w-3" />
              <span>
                {selectedStaff
                  ? `${selectedStaff.role} • ${selectedStaff.status}`
                  : 'Enter 4-digit PIN'}
              </span>
            </p>
          </div>

          {/* 4-Dot PIN Indicator */}
          <div className="my-6 flex items-center justify-center gap-4">
            {[0, 1, 2, 3].map((idx) => {
              const filled = idx < pin.length;
              return (
                <div
                  key={idx}
                  className={`flex h-4 w-4 items-center justify-center rounded-full border-2 transition-all duration-150 ${
                    error
                      ? 'border-rose-500 bg-rose-500/20'
                      : filled
                      ? 'scale-110 border-[#D95D39] bg-[#D95D39] shadow-sm shadow-[#D95D39]/40'
                      : 'border-stone-300 bg-transparent dark:border-stone-600'
                  }`}
                />
              );
            })}
          </div>

          {error && (
            <div className="mb-4 flex items-center justify-center gap-1.5 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 dark:bg-rose-950/60 dark:border-rose-800/70 dark:text-rose-300">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {notice && !error && (
            <div className="mb-4 flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:border-emerald-800/70 dark:text-emerald-300">
              <Check className="h-3.5 w-3.5 shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          {/* Numeric Keypad */}
          <div className="grid grid-cols-3 gap-3">
            {PIN_KEYS.map((key) => {
              const isAction = key === 'clear' || key === 'back';
              return (
                <button
                  key={key}
                  type="button"
                  disabled={submitting}
                  onClick={() => handleKeyPress(key)}
                  className={`flex h-16 items-center justify-center rounded-2xl border font-mono text-xl font-semibold transition-all active:scale-[0.96] cursor-pointer select-none ${
                    isAction
                      ? 'border-transparent bg-stone-200/70 text-xs font-sans font-semibold uppercase tracking-wider text-stone-600 hover:bg-stone-200 dark:bg-[#1E1C1A] dark:text-stone-400 dark:hover:bg-[#292623]'
                      : 'border-[#E5E2DA] bg-white text-stone-900 shadow-2xs hover:border-stone-300 hover:bg-stone-50 dark:border-[#2B2724] dark:bg-[#1B1917] dark:text-stone-100 dark:hover:border-[#3D3834] dark:hover:bg-[#24211E]'
                  }`}
                >
                  {key === 'back' ? (
                    <Delete className="h-5 w-5" />
                  ) : key === 'clear' ? (
                    'Clear'
                  ) : (
                    key
                  )}
                </button>
              );
            })}
          </div>

          {/* Live Timeclock Actions */}
          <div className="mt-6 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() =>
                handleTimeclock(
                  selectedStaff?.status === 'Off Duty' ? 'clock_in' : 'clock_out'
                )
              }
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#E5E2DA] bg-white py-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-[#2B2724] dark:bg-[#1B1917] dark:text-stone-300 dark:hover:bg-[#24211E] transition-colors cursor-pointer"
            >
              <Clock className="h-3.5 w-3.5 text-stone-400" />
              <span>
                {selectedStaff?.status === 'Off Duty' ? 'Clock In' : 'Clock Out'}
              </span>
            </button>
            <button
              type="button"
              onClick={() =>
                handleTimeclock(
                  selectedStaff?.status === 'On Break' ? 'end_break' : 'start_break'
                )
              }
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#E5E2DA] bg-white py-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-[#2B2724] dark:bg-[#1B1917] dark:text-stone-300 dark:hover:bg-[#24211E] transition-colors cursor-pointer"
            >
              <Coffee className="h-3.5 w-3.5 text-stone-400" />
              <span>
                {selectedStaff?.status === 'On Break' ? 'End Break' : 'Start Break'}
              </span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

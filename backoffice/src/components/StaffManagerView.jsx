import { useState } from 'react';
import {
  Plus,
  KeyRound,
  ShieldCheck,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  Check,
} from 'lucide-react';
import { STAFF_USERS } from '../data/mockBackofficeData';

const ROLE_FILTERS = ['All', 'Manager', 'Lead Server', 'Server', 'Bartender', 'Kitchen / KDS'];

const ALL_PERMISSIONS = [
  { id: 'pos', label: 'POS Register & Tables', desc: 'Take orders, fire to kitchen, print checks' },
  { id: 'kds', label: 'Kitchen Display (KDS)', desc: 'View & bump tickets, mark items 86’d' },
  { id: 'discounts', label: 'Apply Discounts & Comps', desc: 'Apply promos or comp items up to 100%' },
  { id: 'voids', label: 'Void Sent Items', desc: 'Cancel items already fired to kitchen' },
  { id: 'cash', label: 'Cash Drawer & Closeout', desc: 'Open cash drawer and run shift closeout' },
  { id: 'backoffice', label: 'Web Back Office Access', desc: 'Manage floors, menu items, and staff' },
];

export default function StaffManagerView() {
  const [roleFilter, setRoleFilter] = useState('All');
  const [editingUser, setEditingUser] = useState(null);

  const users = STAFF_USERS.filter(
    (u) => roleFilter === 'All' || u.role === roleFilter
  );

  const openAddModal = () => {
    setEditingUser({
      isNew: true,
      name: '',
      email: '',
      role: 'Server',
      hourlyRate: '$17.00/hr',
    });
  };

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E2DA] bg-white px-6 py-4 dark:border-[#2B2724] dark:bg-[#1A1816]">
        <div>
          <h1 className="font-display text-xl font-bold text-stone-900 dark:text-stone-100">
            Staff, PINs &amp; Permissions
          </h1>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Add or remove Cibo e Vino team members, manage 4-digit tablet PINs, and control role access
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#D95D39] px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-[#D95D39]/25 hover:bg-[#C24D2B] transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>Add Team Member</span>
        </button>
      </header>

      {/* Role Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E2DA] bg-[#FAF9F6] px-6 py-3 dark:border-[#2B2724] dark:bg-[#151412]">
        <div className="flex flex-wrap items-center gap-1.5">
          {ROLE_FILTERS.map((role) => {
            const active = roleFilter === role;
            return (
              <button
                key={role}
                type="button"
                onClick={() => setRoleFilter(role)}
                className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'border-[#1C1917] bg-[#1C1917] text-white dark:border-[#D95D39] dark:bg-[#D95D39]'
                    : 'border-[#E5E2DA] bg-white text-stone-700 hover:bg-stone-50 dark:border-[#2B2724] dark:bg-[#1A1816] dark:text-stone-300'
                }`}
              >
                {role}
              </button>
            );
          })}
        </div>

        <span className="text-xs font-medium text-stone-500 dark:text-stone-400 tabular-nums">
          {users.length} team members
        </span>
      </div>

      {/* Staff Table */}
      <div className="flex-1 overflow-auto p-6">
        <div className="overflow-hidden rounded-2xl border border-[#E5E2DA] bg-white shadow-2xs dark:border-[#2B2724] dark:bg-[#1A1816]">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5E2DA] bg-[#FAF9F6] text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:border-[#2B2724] dark:bg-[#151412] dark:text-stone-400">
                <th className="px-5 py-3.5">Team Member</th>
                <th className="px-4 py-3.5">Role</th>
                <th className="px-4 py-3.5">Tablet PIN</th>
                <th className="px-4 py-3.5">Permissions</th>
                <th className="px-4 py-3.5">Shift Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EEE8] dark:divide-[#262320]">
              {users.map((u) => (
                <tr
                  key={u.id}
                  className="hover:bg-[#FAF9F6] dark:hover:bg-[#201E1B] transition-colors"
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${u.avatarTone}`}
                      >
                        {u.initials}
                      </div>
                      <div>
                        <div className="font-semibold text-stone-900 dark:text-stone-100 whitespace-nowrap">
                          {u.name}
                        </div>
                        <div className="text-xs text-stone-400 whitespace-nowrap">
                          {u.email} • {u.hourlyRate}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-700 dark:bg-[#262320] dark:text-stone-200">
                      <ShieldCheck className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <span className="rounded-lg border border-[#E5E2DA] bg-[#FAF9F6] px-2.5 py-1 font-mono text-xs font-bold tracking-widest text-stone-700 dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-300">
                        ••••
                      </span>
                      <button
                        type="button"
                        onClick={() => setEditingUser(u)}
                        className="text-[11px] font-semibold text-[#D95D39] hover:underline cursor-pointer"
                      >
                        Reset
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap gap-1.5">
                      {u.permissions.map((perm) => (
                        <span
                          key={perm}
                          className="rounded-md border border-[#E5E2DA] bg-white px-2 py-0.5 text-[11px] font-medium text-stone-600 whitespace-nowrap dark:border-[#2B2724] dark:bg-[#151412] dark:text-stone-300"
                        >
                          {perm}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        u.status === 'On Shift'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'border-stone-200 bg-stone-100 text-stone-600 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-400'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          u.status === 'On Shift'
                            ? 'bg-emerald-500'
                            : 'bg-stone-400'
                        }`}
                      />
                      {u.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingUser(u)}
                        title="Edit Team Member"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E2DA] bg-white text-stone-600 hover:border-[#D95D39] hover:text-[#D95D39] dark:border-[#2B2724] dark:bg-[#151412] dark:text-stone-300 cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Remove User"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E2DA] bg-white text-stone-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 dark:border-[#2B2724] dark:bg-[#151412] dark:text-stone-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Staff Modal */}
      {editingUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/55 p-4 backdrop-blur-[2px]"
          onClick={() => setEditingUser(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Edit staff member"
            className="w-full max-w-2xl overflow-hidden rounded-3xl border border-[#E5E2DA] bg-white shadow-2xl dark:border-[#2B2724] dark:bg-[#1A1816]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E5E2DA] bg-[#FAF9F6] px-6 py-4 dark:border-[#2B2724] dark:bg-[#151412]">
              <div>
                <h2 className="font-display text-lg font-bold text-stone-900 dark:text-stone-100">
                  {editingUser.isNew
                    ? 'Add Team Member'
                    : `Edit ${editingUser.name}`}
                </h2>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  Configure tablet PIN login and POS permissions
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setEditingUser(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E2DA] text-stone-500 hover:bg-stone-100 dark:border-[#2B2724] dark:text-stone-400 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[70vh] space-y-5 overflow-y-auto p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    Full Name
                  </label>
                  <input
                    type="text"
                    defaultValue={editingUser.name}
                    placeholder="e.g., Chiara Esposito"
                    className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-semibold text-stone-900 dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    Email Address
                  </label>
                  <input
                    type="email"
                    defaultValue={editingUser.email}
                    placeholder="chiara@ciboevino.com"
                    className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-stone-900 dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    Role
                  </label>
                  <select
                    defaultValue={editingUser.role}
                    className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3 py-2.5 text-xs font-semibold text-stone-800 dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
                  >
                    <option>Manager</option>
                    <option>Lead Server</option>
                    <option>Server</option>
                    <option>Bartender</option>
                    <option>Kitchen / KDS</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-stone-700 dark:text-stone-300">
                    <KeyRound className="h-3.5 w-3.5 text-[#D95D39]" />
                    4-Digit Tablet POS PIN
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={4}
                      defaultValue="4821"
                      className="w-36 rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2.5 font-mono text-sm font-bold tracking-[0.35em] text-stone-900 dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
                    />
                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E2DA] bg-white px-3 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-[#2B2724] dark:bg-[#151412] dark:text-stone-300 cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Generate</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Permissions Checklist */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                  Permissions &amp; Overrides
                </label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {ALL_PERMISSIONS.map((perm, idx) => {
                    const enabled = idx < 3;
                    return (
                      <div
                        key={perm.id}
                        className={`flex items-start gap-2.5 rounded-xl border p-3 ${
                          enabled
                            ? 'border-[#D95D39]/50 bg-[#FDF0EC]/50 dark:bg-[#D95D39]/15'
                            : 'border-[#E5E2DA] bg-[#FAF9F6] dark:border-[#2B2724] dark:bg-[#121110]'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                            enabled
                              ? 'border-[#D95D39] bg-[#D95D39] text-white'
                              : 'border-stone-300 bg-white dark:border-stone-600 dark:bg-[#1A1816]'
                          }`}
                        >
                          {enabled && <Check className="h-3 w-3 stroke-[3]" />}
                        </span>
                        <div>
                          <div className="text-xs font-bold text-stone-900 dark:text-stone-100">
                            {perm.label}
                          </div>
                          <div className="text-[11px] text-stone-500 dark:text-stone-400">
                            {perm.desc}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-[#E5E2DA] bg-[#FAF9F6] px-6 py-4 dark:border-[#2B2724] dark:bg-[#151412]">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="rounded-xl border border-[#E5E2DA] bg-white px-4 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-50 dark:border-[#2B2724] dark:bg-[#1A1816] dark:text-stone-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="rounded-xl bg-[#D95D39] px-5 py-2 text-xs font-bold text-white shadow-md shadow-[#D95D39]/25 hover:bg-[#C24D2B] cursor-pointer"
              >
                Save Team Member
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

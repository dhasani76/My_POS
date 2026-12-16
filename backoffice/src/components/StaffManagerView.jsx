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
import { backofficeApi } from '../api';

const ROLE_FILTERS = ['All', 'Manager', 'Lead Server', 'Server', 'Bartender', 'Kitchen / KDS'];

const ALL_PERMISSIONS = [
  { id: 'POS Orders', label: 'POS Register & Tables', desc: 'Take orders, fire to kitchen, print checks' },
  { id: 'KDS Bump', label: 'Kitchen Display (KDS)', desc: 'View & bump tickets, mark items 86’d' },
  { id: 'Discounts', label: 'Apply Discounts & Comps', desc: 'Apply promos or comp items' },
  { id: 'Voids & Comps', label: 'Void Sent Items', desc: 'Cancel items already fired to kitchen' },
  { id: 'Cash Drawer', label: 'Cash Drawer & Closeout', desc: 'Open cash drawer and run shift closeout' },
  { id: 'Back Office', label: 'Web Back Office Access', desc: 'Manage floors, menu items, and staff' },
];

export default function StaffManagerView({ staff, onRefresh, showToast }) {
  const [roleFilter, setRoleFilter] = useState('All');
  const [editingUser, setEditingUser] = useState(null);

  const users = staff.filter(
    (u) => roleFilter === 'All' || u.role === roleFilter
  );

  const generatePin = () => String(Math.floor(1000 + Math.random() * 9000));

  const openAddModal = () => {
    setEditingUser({
      isNew: true,
      name: '',
      email: '',
      role: 'Server',
      hourly_rate: 17.0,
      pin: generatePin(),
      permissions: ['POS Orders', 'Split Checks'],
    });
  };

  const togglePermission = (permId) => {
    setEditingUser((prev) => {
      const current = prev.permissions || [];
      const next = current.includes(permId)
        ? current.filter((x) => x !== permId)
        : [...current, permId];
      return { ...prev, permissions: next };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editingUser || !editingUser.name.trim()) return;
    try {
      if (editingUser.isNew) {
        await backofficeApi.createStaff({
          name: editingUser.name.trim(),
          email: editingUser.email.trim(),
          role: editingUser.role,
          hourly_rate: Number(editingUser.hourly_rate),
          pin: editingUser.pin,
          permissions: editingUser.permissions || [],
        });
        showToast(`Added ${editingUser.name} (PIN: ${editingUser.pin}) — synced to tablets`);
      } else {
        const payload = {
          name: editingUser.name.trim(),
          email: editingUser.email.trim(),
          role: editingUser.role,
          hourly_rate: Number(editingUser.hourly_rate),
          permissions: editingUser.permissions || [],
        };
        if (editingUser.pin && editingUser.pin.length >= 4) {
          payload.pin = editingUser.pin;
        }
        await backofficeApi.updateStaff(editingUser.id, payload);
        showToast(`Updated ${editingUser.name}`);
      }
      setEditingUser(null);
      await onRefresh();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleDelete = async (user) => {
    try {
      await backofficeApi.deleteStaff(user.id);
      await onRefresh();
      showToast(`Removed ${user.name} from active roster`);
    } catch (err) {
      showToast(err.message);
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E2DA] bg-white px-6 py-4 dark:border-[#2B2724] dark:bg-[#1A1816]">
        <div>
          <h1 className="font-display text-xl font-bold text-stone-900 dark:text-stone-100">
            Staff, PINs &amp; Permissions
          </h1>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Add or remove Cibo e Vino team members, manage hashed 4-digit tablet PINs, and control role access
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
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-stone-900 text-xs font-bold text-amber-200 dark:bg-[#262320]">
                        {u.initials}
                      </div>
                      <div>
                        <div className="font-semibold text-stone-900 dark:text-stone-100 whitespace-nowrap">
                          {u.name}
                        </div>
                        <div className="text-xs text-stone-400 whitespace-nowrap">
                          {u.email} • ${u.hourly_rate.toFixed(2)}/hr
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
                        onClick={() =>
                          setEditingUser({ ...u, isNew: false, pin: '' })
                        }
                        className="text-[11px] font-semibold text-[#D95D39] hover:underline cursor-pointer"
                      >
                        Reset
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap gap-1.5">
                      {(u.permissions || []).map((perm) => (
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
                  <td className="px-5 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setEditingUser({ ...u, isNew: false, pin: '' })
                        }
                        title="Edit Team Member"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E2DA] bg-white text-stone-600 hover:border-[#D95D39] hover:text-[#D95D39] dark:border-[#2B2724] dark:bg-[#151412] dark:text-stone-300 cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(u)}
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
          <form
            role="dialog"
            aria-modal="true"
            aria-label="Edit staff member"
            onSubmit={handleSave}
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
                  Configure hashed 4-digit tablet PIN login and POS permissions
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
                    required
                    value={editingUser.name}
                    onChange={(e) =>
                      setEditingUser((p) => ({ ...p, name: e.target.value }))
                    }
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
                    required
                    value={editingUser.email}
                    onChange={(e) =>
                      setEditingUser((p) => ({ ...p, email: e.target.value }))
                    }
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
                    value={editingUser.role}
                    onChange={(e) =>
                      setEditingUser((p) => ({ ...p, role: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3 py-2.5 text-xs font-semibold text-stone-800 dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
                  >
                    <option>Manager</option>
                    <option>Lead Server</option>
                    <option>Server</option>
                    <option>Bartender</option>
                    <option>Kitchen / KDS</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    Hourly Rate ($)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={editingUser.hourly_rate}
                    onChange={(e) =>
                      setEditingUser((p) => ({ ...p, hourly_rate: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2.5 font-mono text-sm font-bold text-stone-900 dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
                  />
                </div>
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-stone-700 dark:text-stone-300">
                    <KeyRound className="h-3.5 w-3.5 text-[#D95D39]" />
                    {editingUser.isNew ? '4-Digit PIN' : 'New PIN (optional)'}
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      maxLength={4}
                      required={editingUser.isNew}
                      value={editingUser.pin}
                      onChange={(e) =>
                        setEditingUser((p) => ({
                          ...p,
                          pin: e.target.value.replace(/\D/g, ''),
                        }))
                      }
                      placeholder={editingUser.isNew ? '4821' : 'Keep'}
                      className="w-24 rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3 py-2.5 font-mono text-sm font-bold tracking-widest text-stone-900 dark:border-[#2B2724] dark:bg-[#121110] dark:text-stone-100"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setEditingUser((p) => ({ ...p, pin: generatePin() }))
                      }
                      title="Generate random 4-digit PIN"
                      className="inline-flex items-center justify-center rounded-xl border border-[#E5E2DA] bg-white px-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-[#2B2724] dark:bg-[#151412] dark:text-stone-300 cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                  Permissions &amp; Overrides
                </label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {ALL_PERMISSIONS.map((perm) => {
                    const enabled = (editingUser.permissions || []).includes(perm.id);
                    return (
                      <button
                        key={perm.id}
                        type="button"
                        onClick={() => togglePermission(perm.id)}
                        className={`flex items-start gap-2.5 rounded-xl border p-3 text-left cursor-pointer ${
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
                      </button>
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
                type="submit"
                className="rounded-xl bg-[#D95D39] px-5 py-2 text-xs font-bold text-white shadow-md shadow-[#D95D39]/25 hover:bg-[#C24D2B] cursor-pointer"
              >
                Save Team Member
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

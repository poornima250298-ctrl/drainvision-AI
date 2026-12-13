import React, { useState } from 'react';
import { Users, ShieldAlert, UserPlus } from 'lucide-react';
import { AppDatabase, Role, UserAccount } from '../../types';
import { api } from '../../services/api';
import { Badge } from '../ui/Badge';

interface UserManagementPageProps {
  db: AppDatabase;
  currentUser: UserAccount;
  onSwitchUser: (user: UserAccount) => void;
  onRefresh: () => Promise<void>;
}

const ROLES: Role[] = ['Super Admin', 'Municipal Admin', 'Field Inspector', 'Maintenance Technician', 'Citizen'];

export const UserManagementPage: React.FC<UserManagementPageProps> = ({
  db,
  currentUser,
  onSwitchUser,
  onRefresh,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('Field Inspector');
  const [ward, setWard] = useState('Ward 173 - Adyar');

  const isAdmin = currentUser.role === 'Super Admin' || currentUser.role === 'Municipal Admin';

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    await api.createUser({ name, email, role, ward, actor: currentUser.name });
    setName('');
    setEmail('');
    await onRefresh();
  };

  const handleRoleChange = async (id: string, newRole: Role) => {
    await api.updateUser(id, { role: newRole, actor: currentUser.name });
    await onRefresh();
  };

  if (!isAdmin) {
    return (
      <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center space-y-3">
        <ShieldAlert className="w-10 h-10 text-rose-500 mx-auto" />
        <h3 className="text-lg font-bold text-slate-900">Administrator Access Required</h3>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          Your current demo role (<strong>{currentUser.role}</strong>) does not have permission to manage user accounts. Switch to Super Admin or Municipal Admin in the top bar to test RBAC controls.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900">
        <strong>Prototype RBAC Notice:</strong> These are demonstration accounts with instant role switching for evaluation. Production deployments must enforce JWT/OAuth2 authentication, password hashing, and server-side RBAC middleware.
      </div>

      <form onSubmit={handleAddUser} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
        <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
          <UserPlus className="w-4 h-4 text-cyan-600" /> Add Demonstration User
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input type="text" required placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <input type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <select value={role} onChange={(e) => setRole(e.target.value as Role)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm">
            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
          <input type="text" placeholder="Assigned Ward" value={ward} onChange={(e) => setWard(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <button type="submit" className="rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 px-4 py-2">
            Add User
          </button>
        </div>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm overflow-x-auto">
        <h3 className="text-base font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <Users className="w-4 h-4 text-cyan-600" /> System Users & Role Directory ({db.users.length})
        </h3>
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
              <th className="py-2.5 pr-4">User</th>
              <th className="py-2.5 pr-4">Email</th>
              <th className="py-2.5 pr-4">Role</th>
              <th className="py-2.5 pr-4">Ward</th>
              <th className="py-2.5 pr-4">Status</th>
              <th className="py-2.5">Demo Session</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {db.users.map((u) => (
              <tr key={u.id}>
                <td className="py-3 pr-4 font-medium text-slate-900">{u.name}</td>
                <td className="py-3 pr-4 text-slate-600 text-xs">{u.email}</td>
                <td className="py-3 pr-4">
                  <select
                    value={u.role}
                    onChange={(e) => handleRoleChange(u.id, e.target.value as Role)}
                    className="rounded-lg border border-slate-200 px-2 py-1 text-xs bg-white"
                  >
                    {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                </td>
                <td className="py-3 pr-4 text-xs text-slate-600">{u.ward}</td>
                <td className="py-3 pr-4"><Badge label={u.status} variant="status" /></td>
                <td className="py-3">
                  {currentUser.id === u.id ? (
                    <span className="text-xs font-semibold text-emerald-700">Current Session</span>
                  ) : (
                    <button
                      onClick={() => onSwitchUser(u)}
                      className="text-xs font-semibold text-cyan-700 hover:underline"
                    >
                      Switch to User
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

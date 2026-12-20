import React, { useCallback, useEffect, useState } from 'react';
import { Search, ShieldCheck } from 'lucide-react';
import { userService } from '../services/userService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import useDebounce from '../hooks/useDebounce';
import Badge from '../components/Badge';
import { SkeletonTable } from '../components/Skeleton';
import ErrorState from '../components/ErrorState';
import { formatDate, getErrorMessage } from '../utils/formatters';

export default function UserManagement() {
  const { user: me } = useAuth();
  const { addToast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const debouncedSearch = useDebounce(search, 300);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await userService.list({ search: debouncedSearch, role: roleFilter });
      setUsers(res.data.users);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, roleFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleRole = async (id, role) => {
    try {
      const res = await userService.updateRole(id, role);
      setUsers((prev) => prev.map((u) => (u._id === id ? res.data.user : u)));
      addToast(`Role updated to ${role}.`);
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    }
  };

  const handleToggle = async (target) => {
    try {
      const res = await userService.toggleStatus(target._id, !target.isActive);
      setUsers((prev) => prev.map((u) => (u._id === target._id ? res.data.user : u)));
      addToast(res.message);
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900">
          <ShieldCheck className="h-6 w-6 text-indigo-600" /> User Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">Manage user roles and activate or deactivate accounts.</p>
      </div>

      <div className="card grid grid-cols-1 gap-3 p-4 sm:grid-cols-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder="Search name, email, department..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="all">All Roles</option>
          <option value="admin">Admin</option>
          <option value="recruiter">Recruiter</option>
          <option value="candidate">Candidate</option>
        </select>
      </div>

      {loading ? (
        <SkeletonTable rows={5} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Department</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Joined</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{u.name} {u._id === me?._id && <span className="text-[11px] font-normal text-indigo-600">(You)</span>}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">{u.department || '—'}</td>
                    <td className="px-5 py-3.5">
                      <select
                        value={u.role}
                        disabled={u._id === me?._id}
                        onChange={(e) => handleRole(u._id, e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 disabled:opacity-60"
                      >
                        <option value="admin">Admin</option>
                        <option value="recruiter">Recruiter</option>
                        <option value="candidate">Candidate</option>
                      </select>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge label={u.isActive ? 'Active' : 'Inactive'} variant={u.isActive ? 'published' : 'cancelled'} />
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">{formatDate(u.createdAt)}</td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        disabled={u._id === me?._id}
                        onClick={() => handleToggle(u)}
                        className="btn-secondary px-2.5 py-1 text-xs disabled:opacity-40"
                      >
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

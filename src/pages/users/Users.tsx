import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Users as UsersIcon, UserCheck, UserX, Trash2, Shield } from 'lucide-react';
import { usersApi } from '../../api/users';
import { Badge, Button, PageLoader, EmptyState, Modal, Select } from '../../components/ui';
import { format } from 'date-fns';
import type { User, UserRole } from '../../types';
import { useAuth } from '../../context/AuthContext';

const roleVariant = (r: string): 'danger' | 'warning' | 'info' | 'purple' | 'success' => {
  const m: Record<string, 'danger' | 'warning' | 'info' | 'purple' | 'success'> = {
    admin: 'danger', officer: 'warning', emergency_responder: 'info', user: 'success',
  };
  return m[r] || 'info';
};

const ROLE_FILTER_OPTIONS = [
  { value: '', label: 'All Roles' },
  { value: 'admin', label: 'Admin' },
  { value: 'officer', label: 'Officer' },
  { value: 'emergency_responder', label: 'Emergency Responder' },
  { value: 'user', label: 'User' },
];

export function Users() {
  const { user: currentUser } = useAuth();
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['users', roleFilter],
    queryFn: () => usersApi.getAll({ role: roleFilter as UserRole || undefined }),
  });

  const users: User[] = (data as { data?: User[] } | User[] | undefined)
    ? (Array.isArray(data) ? data : (data as { data?: User[] })?.data ?? [])
    : [];

  const activateMutation = useMutation({
    mutationFn: (id: string) => usersApi.activate(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  });

  const deactivateMutation = useMutation({
    mutationFn: (id: string) => usersApi.deactivate(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => usersApi.remove(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); setDeleteId(null); },
  });

  const filtered = users.filter((u) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.username.toLowerCase().includes(q);
  });

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-4">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, or username..."
              className="w-full bg-slate-700/50 border border-slate-600/50 text-slate-100 placeholder-slate-400 rounded-xl pl-10 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/50 transition-all"
            />
          </div>
          <div className="w-44">
            <Select
              options={ROLE_FILTER_OPTIONS}
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            />
          </div>
        </div>
        <p className="text-xs text-slate-500 mt-2">{filtered.length} users</p>
      </div>

      {/* Table */}
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState
            title="No users found"
            description="Try adjusting your search or filters"
            icon={<UsersIcon className="w-8 h-8" />}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700/50">
                  <th className="text-left text-xs font-semibold text-slate-400 px-5 py-3.5 uppercase tracking-wide">User</th>
                  <th className="text-left text-xs font-semibold text-slate-400 px-5 py-3.5 uppercase tracking-wide">Role</th>
                  <th className="text-left text-xs font-semibold text-slate-400 px-5 py-3.5 uppercase tracking-wide">Status</th>
                  <th className="text-left text-xs font-semibold text-slate-400 px-5 py-3.5 uppercase tracking-wide">Joined</th>
                  <th className="text-right text-xs font-semibold text-slate-400 px-5 py-3.5 uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/30">
                {filtered.map((u: User) => (
                  <tr key={u.id} className="hover:bg-slate-700/20 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-rose-500 to-orange-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                          {u.fullName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-200">{u.fullName}</p>
                          <p className="text-xs text-slate-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <Shield className="w-3 h-3 text-slate-500" />
                        <Badge variant={roleVariant(u.role)} size="sm">
                          {u.role.replace('_', ' ')}
                        </Badge>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={u.isActive ? 'success' : 'default'} size="sm" dot>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-xs text-slate-400">
                        {format(new Date(u.createdAt), 'MMM d, yyyy')}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {currentUser?.role === 'admin' && u.id !== currentUser.id && (
                          <>
                            {u.isActive ? (
                              <Button
                                variant="ghost"
                                size="sm"
                                icon={<UserX className="w-3.5 h-3.5" />}
                                loading={deactivateMutation.isPending}
                                onClick={() => deactivateMutation.mutate(u.id)}
                              >
                                Deactivate
                              </Button>
                            ) : (
                              <Button
                                variant="ghost"
                                size="sm"
                                icon={<UserCheck className="w-3.5 h-3.5" />}
                                loading={activateMutation.isPending}
                                onClick={() => activateMutation.mutate(u.id)}
                              >
                                Activate
                              </Button>
                            )}
                            <Button
                              variant="danger"
                              size="sm"
                              icon={<Trash2 className="w-3.5 h-3.5" />}
                              onClick={() => setDeleteId(u.id)}
                            >
                              Delete
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete modal */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Delete User" size="sm">
        <p className="text-sm text-slate-300 mb-5">
          Are you sure you want to permanently delete this user? This action cannot be undone.
        </p>
        <div className="flex gap-2 justify-end">
          <Button variant="secondary" onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button
            variant="danger"
            loading={deleteMutation.isPending}
            onClick={() => deleteId && deleteMutation.mutate(deleteId)}
          >
            Delete User
          </Button>
        </div>
      </Modal>
    </div>
  );
}

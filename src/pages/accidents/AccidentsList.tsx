import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Search, Filter, AlertTriangle, MapPin, Clock, Eye, Trash2 } from 'lucide-react';
import { accidentsApi } from '../../api/accidents';
import { Badge, Button, PageLoader, EmptyState, Select, Modal } from '../../components/ui';
import { formatDistanceToNow } from 'date-fns';
import type { Accident, AccidentStatus } from '../../types';
import { useAuth } from '../../context/AuthContext';

const severityColors: Record<string, string> = {
  minor: '#10b981',
  moderate: '#f59e0b',
  severe: '#f97316',
  fatal: '#ef4444',
};

const statusVariant = (s: string): 'success' | 'warning' | 'danger' | 'info' | 'default' | 'purple' => {
  const m: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'default' | 'purple'> = {
    submitted: 'info', under_review: 'warning', verified: 'purple',
    dispatched: 'warning', resolved: 'success', closed: 'default',
    rejected: 'danger', duplicate: 'default',
  };
  return m[s] || 'default';
};

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'submitted', label: 'Submitted' },
  { value: 'under_review', label: 'Under Review' },
  { value: 'verified', label: 'Verified' },
  { value: 'dispatched', label: 'Dispatched' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' },
  { value: 'rejected', label: 'Rejected' },
];

const SEVERITY_OPTIONS = [
  { value: '', label: 'All Severities' },
  { value: 'minor', label: 'Minor' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'severe', label: 'Severe' },
  { value: 'fatal', label: 'Fatal' },
];

export function AccidentsList() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: accidents = [], isLoading } = useQuery({
    queryKey: ['accidents'],
    queryFn: accidentsApi.getAll,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => accidentsApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['accidents'] });
      setDeleteId(null);
    },
  });

  const filtered = accidents.filter((a: Accident) => {
    const matchSearch =
      !search ||
      a.reportNumber.toLowerCase().includes(search.toLowerCase()) ||
      a.locationAddress.toLowerCase().includes(search.toLowerCase()) ||
      a.description.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || a.status === statusFilter;
    const matchSeverity = !severityFilter || a.severity === severityFilter;
    return matchSearch && matchStatus && matchSeverity;
  });

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by report #, location, or description..."
              className="w-full bg-slate-700/50 border border-slate-600/50 text-slate-100 placeholder-slate-400 rounded-xl pl-10 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/50 transition-all"
            />
          </div>
          <div className="flex gap-2">
            <div className="w-40">
              <Select
                options={STATUS_OPTIONS}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              />
            </div>
            <div className="w-36">
              <Select
                options={SEVERITY_OPTIONS}
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
              />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-2">
          <Filter className="w-3.5 h-3.5 text-slate-500" />
          <span className="text-xs text-slate-500">{filtered.length} of {accidents.length} incidents</span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState
            title="No incidents found"
            description="Try adjusting your filters or search terms"
            icon={<AlertTriangle className="w-8 h-8" />}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700/50">
                  <th className="text-left text-xs font-semibold text-slate-400 px-5 py-3.5 uppercase tracking-wide">Report #</th>
                  <th className="text-left text-xs font-semibold text-slate-400 px-5 py-3.5 uppercase tracking-wide">Location</th>
                  <th className="text-left text-xs font-semibold text-slate-400 px-5 py-3.5 uppercase tracking-wide">Severity</th>
                  <th className="text-left text-xs font-semibold text-slate-400 px-5 py-3.5 uppercase tracking-wide">Status</th>
                  <th className="text-left text-xs font-semibold text-slate-400 px-5 py-3.5 uppercase tracking-wide">AI Score</th>
                  <th className="text-left text-xs font-semibold text-slate-400 px-5 py-3.5 uppercase tracking-wide">Reported</th>
                  <th className="text-right text-xs font-semibold text-slate-400 px-5 py-3.5 uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/30">
                {filtered.map((accident: Accident) => (
                  <tr key={accident.id} className="hover:bg-slate-700/20 transition-colors group">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: severityColors[accident.severity] }} />
                        <span className="text-sm font-semibold text-slate-200">#{accident.reportNumber}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 max-w-xs">
                      <div className="flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-500 mt-0.5 flex-shrink-0" />
                        <p className="text-sm text-slate-300 truncate">{accident.locationAddress}</p>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge
                        variant={accident.severity === 'fatal' ? 'danger' : accident.severity === 'severe' ? 'warning' : accident.severity === 'moderate' ? 'warning' : 'success'}
                        size="sm"
                        dot
                      >
                        {accident.severity}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={statusVariant(accident.status)} size="sm">
                        {accident.status.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      {accident.aiSeverityScore != null ? (
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 bg-slate-700 rounded-full w-16 overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${accident.aiSeverityScore}%`,
                                background: accident.aiSeverityScore > 70 ? '#ef4444' : accident.aiSeverityScore > 40 ? '#f97316' : '#10b981',
                              }}
                            />
                          </div>
                          <span className="text-xs text-slate-400">{accident.aiSeverityScore}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-600">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1 text-xs text-slate-400">
                        <Clock className="w-3 h-3" />
                        {formatDistanceToNow(new Date(accident.createdAt), { addSuffix: true })}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link to={`/accidents/${accident.id}`}>
                          <Button variant="ghost" size="sm" icon={<Eye className="w-3.5 h-3.5" />}>
                            View
                          </Button>
                        </Link>
                        {user?.role === 'admin' && (
                          <Button
                            variant="danger"
                            size="sm"
                            icon={<Trash2 className="w-3.5 h-3.5" />}
                            onClick={() => setDeleteId(accident.id)}
                          >
                            Delete
                          </Button>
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

      {/* Delete Confirm Modal */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Accident" size="sm">
        <p className="text-sm text-slate-300 mb-5">
          Are you sure you want to permanently delete this accident report? This action cannot be undone.
        </p>
        <div className="flex gap-2 justify-end">
          <Button variant="secondary" onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button
            variant="danger"
            loading={deleteMutation.isPending}
            onClick={() => deleteId && deleteMutation.mutate(deleteId)}
          >
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}

// Update status helper
export function updateStatusOptions(): { value: AccidentStatus; label: string }[] {
  return [
    { value: 'submitted', label: 'Submitted' },
    { value: 'under_review', label: 'Under Review' },
    { value: 'verified', label: 'Verified' },
    { value: 'dispatched', label: 'Dispatched' },
    { value: 'resolved', label: 'Resolved' },
    { value: 'closed', label: 'Closed' },
    { value: 'rejected', label: 'Rejected' },
  ];
}

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Siren, Clock, MapPin, User, CheckCircle, AlertTriangle, TrendingUp } from 'lucide-react';
import { emergencyServicesApi } from '../../api/emergencyServices';
import { Badge, Button, PageLoader, EmptyState, Modal, Select } from '../../components/ui';
import { formatDistanceToNow } from 'date-fns';
import type { EmergencyService, ServiceStatus } from '../../types';

const serviceTypeIcon = (type: string) => {
  const icons: Record<string, string> = {
    police: '🚔', ambulance: '🚑', fire_department: '🚒',
    tow_truck: '🚛', other: '🚨',
  };
  return icons[type] || '🚨';
};

const statusVariant = (s: string): 'success' | 'warning' | 'danger' | 'info' | 'default' | 'purple' => {
  const m: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'default' | 'purple'> = {
    requested: 'info', dispatched: 'warning', accepted: 'purple',
    en_route: 'warning', on_scene: 'success', completed: 'success',
    cancelled: 'danger',
  };
  return m[s] || 'default';
};

const STATUS_OPTIONS: { value: ServiceStatus; label: string }[] = [
  { value: 'requested', label: 'Requested' },
  { value: 'dispatched', label: 'Dispatched' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'en_route', label: 'En Route' },
  { value: 'on_scene', label: 'On Scene' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export function EmergencyServices() {
  const qc = useQueryClient();
  const [statusModal, setStatusModal] = useState<{ id: string; current: ServiceStatus } | null>(null);
  const [newStatus, setNewStatus] = useState<ServiceStatus>('requested');
  const [resolveModal, setResolveModal] = useState<string | null>(null);
  const [resolveNotes, setResolveNotes] = useState('');

  const { data: services = [], isLoading } = useQuery({
    queryKey: ['emergency-services'],
    queryFn: emergencyServicesApi.getAll,
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ServiceStatus }) =>
      emergencyServicesApi.updateStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['emergency-services'] });
      setStatusModal(null);
    },
  });

  const resolveMutation = useMutation({
    mutationFn: ({ id, notes }: { id: string; notes: string }) =>
      emergencyServicesApi.resolve(id, undefined, notes),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['emergency-services'] });
      setResolveModal(null);
      setResolveNotes('');
    },
  });

  // Stats
  const active = services.filter((s: EmergencyService) => ['dispatched', 'accepted', 'en_route'].includes(s.status)).length;
  const onScene = services.filter((s: EmergencyService) => s.status === 'on_scene').length;
  const completed = services.filter((s: EmergencyService) => s.status === 'completed').length;

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-5">
      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Active', value: active, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
          { label: 'On Scene', value: onScene, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
          { label: 'Completed', value: completed, color: 'text-sky-400', bg: 'bg-sky-500/10 border-sky-500/20' },
        ].map((s) => (
          <div key={s.label} className={`border rounded-2xl p-4 ${s.bg}`}>
            <p className="text-xs text-slate-400">{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Services list */}
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/50">
          <div>
            <h3 className="text-slate-200 font-semibold text-sm">Emergency Services</h3>
            <p className="text-xs text-slate-500">{services.length} total</p>
          </div>
          <Siren className="w-4 h-4 text-rose-400" />
        </div>

        {services.length === 0 ? (
          <EmptyState
            title="No emergency services"
            description="Emergency service records will appear here"
            icon={<Siren className="w-8 h-8" />}
          />
        ) : (
          <div className="divide-y divide-slate-700/30">
            {(services as EmergencyService[]).map((svc) => (
              <div key={svc.id} className="px-6 py-4 hover:bg-slate-700/20 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-700/50 flex items-center justify-center text-xl flex-shrink-0">
                      {serviceTypeIcon(svc.type)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm font-semibold text-slate-200 capitalize">
                          {svc.type.replace('_', ' ')}
                        </p>
                        <Badge variant={statusVariant(svc.status)} size="sm" dot>
                          {svc.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-400">{svc.serviceProvider}</p>
                      <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {svc.accidentId.slice(0, 8)}...
                        </span>
                        {svc.responder && (
                          <span className="flex items-center gap-1">
                            <User className="w-3 h-3" />
                            {svc.responder.fullName}
                          </span>
                        )}
                        {svc.eta && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            ETA: {svc.eta}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDistanceToNow(new Date(svc.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                      {svc.notes && (
                        <p className="text-xs text-slate-400 mt-1 italic">{svc.notes}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<TrendingUp className="w-3.5 h-3.5" />}
                      onClick={() => { setNewStatus(svc.status); setStatusModal({ id: svc.id, current: svc.status }); }}
                    >
                      Status
                    </Button>
                    {['dispatched', 'en_route', 'on_scene'].includes(svc.status) && (
                      <Button
                        variant="outline"
                        size="sm"
                        icon={<CheckCircle className="w-3.5 h-3.5" />}
                        onClick={() => setResolveModal(svc.id)}
                      >
                        Resolve
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Update status modal */}
      <Modal isOpen={!!statusModal} onClose={() => setStatusModal(null)} title="Update Service Status" size="sm">
        <div className="space-y-4">
          <Select
            label="Status"
            options={STATUS_OPTIONS}
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value as ServiceStatus)}
          />
          <div className="flex gap-2 justify-end">
            <Button variant="secondary" onClick={() => setStatusModal(null)}>Cancel</Button>
            <Button
              loading={statusMutation.isPending}
              onClick={() => statusModal && statusMutation.mutate({ id: statusModal.id, status: newStatus })}
            >
              Update
            </Button>
          </div>
        </div>
      </Modal>

      {/* Resolve modal */}
      <Modal isOpen={!!resolveModal} onClose={() => setResolveModal(null)} title="Resolve Emergency Service">
        <div className="space-y-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-slate-300">Resolution Notes</label>
            <textarea
              value={resolveNotes}
              onChange={(e) => setResolveNotes(e.target.value)}
              placeholder="Describe the outcome and resolution..."
              rows={3}
              className="w-full bg-slate-700/50 border border-slate-600/50 text-slate-100 placeholder-slate-400 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/50 resize-none"
            />
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="secondary" onClick={() => setResolveModal(null)}>Cancel</Button>
            <Button
              loading={resolveMutation.isPending}
              icon={<CheckCircle className="w-4 h-4" />}
              onClick={() => resolveModal && resolveMutation.mutate({ id: resolveModal, notes: resolveNotes })}
            >
              Mark as Resolved
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

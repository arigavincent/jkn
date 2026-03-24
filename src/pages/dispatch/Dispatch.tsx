import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Radio, Clock, CheckCircle, AlertTriangle, Activity } from 'lucide-react';
import { dispatchApi } from '../../api/dispatch';
import { Badge, PageLoader, EmptyState, StatCard } from '../../components/ui';
import { formatDistanceToNow } from 'date-fns';
import { clsx } from 'clsx';
import type { EmergencyService } from '../../types';

const serviceTypeIcon: Record<string, string> = {
  police: '🚔', ambulance: '🚑', fire_department: '🚒', tow_truck: '🚛', other: '🚨',
};

const statusVariant = (s: string): 'success' | 'warning' | 'danger' | 'info' | 'default' | 'purple' => {
  const m: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'default' | 'purple'> = {
    requested: 'info', dispatched: 'warning', accepted: 'purple',
    en_route: 'warning', on_scene: 'success', completed: 'success', cancelled: 'danger',
  };
  return m[s] || 'default';
};

type Tab = 'active' | 'pending' | 'completed';

function DispatchCard({ svc }: { svc: EmergencyService }) {
  return (
    <div className="flex items-start gap-3 p-4 bg-slate-900/40 rounded-xl border border-slate-700/30 hover:border-slate-600/50 transition-all">
      <div className="w-10 h-10 rounded-xl bg-slate-700/50 flex items-center justify-center text-xl flex-shrink-0">
        {serviceTypeIcon[svc.type] || '🚨'}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-1">
          <p className="text-sm font-semibold text-slate-200 capitalize">{svc.type.replace('_', ' ')}</p>
          <Badge variant={statusVariant(svc.status)} size="sm" dot>
            {svc.status.replace('_', ' ')}
          </Badge>
        </div>
        <p className="text-xs text-slate-400 truncate">{svc.serviceProvider} · {svc.contactNumber}</p>
        <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-500">
          <span>Incident: {svc.accidentId.slice(0, 8)}...</span>
          {svc.eta && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />ETA: {svc.eta}</span>}
          <span>{formatDistanceToNow(new Date(svc.createdAt), { addSuffix: true })}</span>
        </div>
        {svc.responder && (
          <p className="text-xs text-emerald-400 mt-1">Responder: {svc.responder.fullName}</p>
        )}
      </div>
    </div>
  );
}

export function Dispatch() {
  const [tab, setTab] = useState<Tab>('active');

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dispatch-stats'],
    queryFn: dispatchApi.getStatistics,
  });

  const { data: activeDispatches = [], isLoading: activeLoading } = useQuery({
    queryKey: ['dispatch-active'],
    queryFn: dispatchApi.getActive,
    refetchInterval: 30000,
  });

  const { data: pendingDispatches = [], isLoading: pendingLoading } = useQuery({
    queryKey: ['dispatch-pending'],
    queryFn: dispatchApi.getPending,
  });

  const { data: completedDispatches = [], isLoading: completedLoading } = useQuery({
    queryKey: ['dispatch-completed'],
    queryFn: dispatchApi.getCompleted,
  });

  const tabData: Record<Tab, EmergencyService[]> = {
    active: activeDispatches as EmergencyService[],
    pending: pendingDispatches as EmergencyService[],
    completed: completedDispatches as EmergencyService[],
  };

  const currentData = tabData[tab];
  const isLoading = activeLoading || pendingLoading || completedLoading || statsLoading;

  if (isLoading) return <PageLoader />;

  const tabs: { id: Tab; label: string; count: number; color: string }[] = [
    { id: 'active', label: 'Active', count: activeDispatches.length, color: 'text-rose-400' },
    { id: 'pending', label: 'Pending', count: pendingDispatches.length, color: 'text-amber-400' },
    { id: 'completed', label: 'Completed', count: completedDispatches.length, color: 'text-emerald-400' },
  ];

  return (
    <div className="space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Active Dispatches" value={stats?.active ?? 0} icon={<Activity className="w-5 h-5" />} color="red" />
        <StatCard title="Completed" value={stats?.completed ?? 0} icon={<CheckCircle className="w-5 h-5" />} color="emerald" />
        <StatCard title="Total Dispatches" value={stats?.total ?? 0} icon={<Radio className="w-5 h-5" />} color="sky" />
        <StatCard
          title="Avg Response"
          value={stats?.avgResponseTime ? `${stats.avgResponseTime}m` : 'N/A'}
          icon={<Clock className="w-5 h-5" />}
          color="purple"
        />
      </div>

      {/* Live indicator */}
      {tab === 'active' && activeDispatches.length > 0 && (
        <div className="flex items-center gap-2 bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-2.5">
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
          <span className="text-sm text-rose-300 font-medium">
            {activeDispatches.length} active dispatch{activeDispatches.length !== 1 ? 'es' : ''} in progress
          </span>
          <span className="text-xs text-slate-500 ml-auto">Auto-refreshes every 30s</span>
        </div>
      )}

      {/* Tabs + Content */}
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl overflow-hidden">
        <div className="flex border-b border-slate-700/50">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={clsx(
                'flex-1 px-4 py-3.5 text-sm font-medium transition-all',
                tab === t.id
                  ? 'border-b-2 border-rose-500 text-rose-400 bg-rose-500/5'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/30'
              )}
            >
              {t.label}
              <span className={clsx('ml-2 text-xs px-1.5 py-0.5 rounded-full', tab === t.id ? 'bg-rose-500/20' : 'bg-slate-700')}>
                {t.count}
              </span>
            </button>
          ))}
        </div>

        <div className="p-4">
          {currentData.length === 0 ? (
            <EmptyState
              title={`No ${tab} dispatches`}
              description={tab === 'active' ? 'All emergency services are currently standby' : undefined}
              icon={tab === 'active' ? <Radio className="w-8 h-8" /> : tab === 'pending' ? <Clock className="w-8 h-8" /> : <CheckCircle className="w-8 h-8" />}
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {currentData.map((svc) => (
                <DispatchCard key={svc.id} svc={svc} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Siren,
  Radio,
  Users,
  ArrowRight,
  TrendingUp,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { accidentsApi } from '../../api/accidents';
import { dispatchApi } from '../../api/dispatch';
import { usersApi } from '../../api/users';
import { StatCard, Badge, PageLoader, EmptyState } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import type { Accident } from '../../types';

const severityColors: Record<string, string> = {
  minor: '#10b981',
  moderate: '#f59e0b',
  severe: '#f97316',
  fatal: '#ef4444',
};

const statusVariant = (status: string) => {
  const map: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'default' | 'purple'> = {
    submitted: 'info',
    under_review: 'warning',
    verified: 'purple',
    dispatched: 'warning',
    resolved: 'success',
    closed: 'default',
    rejected: 'danger',
    duplicate: 'default',
  };
  return map[status] || 'default';
};

export function Dashboard() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin' || user?.role === 'officer';

  const { data: accidents, isLoading: accLoading } = useQuery({
    queryKey: ['accidents'],
    queryFn: accidentsApi.getAll,
    enabled: isAdmin,
  });

  const { data: stats } = useQuery({
    queryKey: ['accident-stats'],
    queryFn: accidentsApi.getStatistics,
    enabled: isAdmin,
  });

  const { data: dispatchStats } = useQuery({
    queryKey: ['dispatch-stats'],
    queryFn: dispatchApi.getStatistics,
    enabled: isAdmin,
  });

  const { data: userStats } = useQuery({
    queryKey: ['user-stats'],
    queryFn: usersApi.getStats,
    enabled: user?.role === 'admin',
  });

  const recentAccidents = accidents?.slice(0, 5) ?? [];

  const severityData = stats?.bySeverity
    ? Object.entries(stats.bySeverity).map(([name, count]) => ({ name, count }))
    : [];

  const statusData = stats?.byStatus
    ? Object.entries(stats.byStatus).map(([name, count]) => ({ name: name.replace('_', ' '), count }))
    : [];

  if (accLoading) return <PageLoader />;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-rose-900/40 to-orange-900/30 border border-rose-700/30 rounded-2xl p-6">
        <div className="absolute right-0 top-0 w-64 h-full opacity-10">
          <div className="w-full h-full bg-gradient-to-l from-rose-400 to-transparent" />
        </div>
        <div className="relative">
          <p className="text-rose-300 text-sm font-medium mb-1">Welcome back</p>
          <h2 className="text-2xl font-bold text-slate-100">{user?.fullName}</h2>
          <p className="text-slate-400 text-sm mt-1 capitalize">{user?.role?.replace('_', ' ')} · SmartResponse Emergency System</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Incidents"
          value={stats?.total ?? accidents?.length ?? 0}
          icon={<AlertTriangle className="w-5 h-5" />}
          color="red"
          subtitle="All time reports"
        />
        <StatCard
          title="Active Dispatches"
          value={dispatchStats?.active ?? 0}
          icon={<Radio className="w-5 h-5" />}
          color="amber"
          subtitle="Currently en route"
        />
        <StatCard
          title="Resolved"
          value={dispatchStats?.completed ?? 0}
          icon={<CheckCircle2 className="w-5 h-5" />}
          color="emerald"
          subtitle="Completed responses"
        />
        <StatCard
          title="Total Users"
          value={userStats?.total ?? 0}
          icon={<Users className="w-5 h-5" />}
          color="sky"
          subtitle={`${userStats?.active ?? 0} active`}
        />
      </div>

      {/* Charts Row */}
      {(severityData.length > 0 || statusData.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Severity Breakdown */}
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-slate-200 font-semibold text-sm">Severity Breakdown</h3>
                <p className="text-xs text-slate-500">Incidents by severity level</p>
              </div>
              <TrendingUp className="w-4 h-4 text-slate-500" />
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={severityData} barSize={28}>
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#f1f5f9', fontSize: 12 }}
                  cursor={{ fill: 'rgba(148,163,184,0.05)' }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {severityData.map((entry) => (
                    <Cell key={entry.name} fill={severityColors[entry.name] || '#64748b'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Status Distribution */}
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-slate-200 font-semibold text-sm">Status Distribution</h3>
                <p className="text-xs text-slate-500">Incidents by current status</p>
              </div>
              <Siren className="w-4 h-4 text-slate-500" />
            </div>
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="50%" height={160}>
                <PieChart>
                  <Pie data={statusData} dataKey="count" cx="50%" cy="50%" outerRadius={65} innerRadius={40}>
                    {statusData.map((_, i) => (
                      <Cell key={i} fill={['#e11d48','#f59e0b','#10b981','#3b82f6','#8b5cf6','#f97316','#6b7280','#94a3b8'][i % 8]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#f1f5f9', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-1.5">
                {statusData.slice(0, 5).map((item, i) => (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full" style={{ background: ['#e11d48','#f59e0b','#10b981','#3b82f6','#8b5cf6'][i % 5] }} />
                      <span className="text-slate-400 capitalize">{item.name}</span>
                    </div>
                    <span className="text-slate-300 font-medium">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recent Accidents */}
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/50">
          <div>
            <h3 className="text-slate-200 font-semibold text-sm">Recent Incidents</h3>
            <p className="text-xs text-slate-500">Latest accident reports</p>
          </div>
          <Link
            to="/accidents"
            className="flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 transition-colors font-medium"
          >
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {recentAccidents.length === 0 ? (
          <EmptyState
            title="No incidents yet"
            description="Recent accident reports will appear here"
            icon={<AlertTriangle className="w-8 h-8" />}
          />
        ) : (
          <div className="divide-y divide-slate-700/30">
            {recentAccidents.map((accident: Accident) => (
              <Link
                key={accident.id}
                to={`/accidents/${accident.id}`}
                className="flex items-center gap-4 px-6 py-3.5 hover:bg-slate-700/20 transition-colors group"
              >
                <div
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ background: severityColors[accident.severity] || '#64748b' }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-200 font-medium truncate group-hover:text-white">
                    #{accident.reportNumber}
                  </p>
                  <p className="text-xs text-slate-500 truncate">{accident.locationAddress}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Badge variant={statusVariant(accident.status)} size="sm">
                    {accident.status.replace('_', ' ')}
                  </Badge>
                  <div className="flex items-center gap-1 text-xs text-slate-500">
                    <Clock className="w-3 h-3" />
                    {formatDistanceToNow(new Date(accident.createdAt), { addSuffix: true })}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Link
          to="/report"
          className="flex items-center gap-3 bg-gradient-to-r from-rose-600/20 to-orange-600/10 border border-rose-500/30 rounded-2xl p-4 hover:from-rose-600/30 hover:to-orange-600/20 transition-all group"
        >
          <div className="w-9 h-9 rounded-xl bg-rose-500/20 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-5 h-5 text-rose-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-200">Report Incident</p>
            <p className="text-xs text-slate-500">Submit a new report</p>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-500 ml-auto group-hover:text-rose-400 transition-colors" />
        </Link>

        <Link
          to="/dispatch"
          className="flex items-center gap-3 bg-slate-800/50 border border-slate-700/50 rounded-2xl p-4 hover:bg-slate-700/40 transition-all group"
        >
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 flex items-center justify-center flex-shrink-0">
            <Radio className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-200">Dispatch Center</p>
            <p className="text-xs text-slate-500">View active dispatches</p>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-500 ml-auto group-hover:text-amber-400 transition-colors" />
        </Link>

        <Link
          to="/emergency-services"
          className="flex items-center gap-3 bg-slate-800/50 border border-slate-700/50 rounded-2xl p-4 hover:bg-slate-700/40 transition-all group"
        >
          <div className="w-9 h-9 rounded-xl bg-sky-500/20 flex items-center justify-center flex-shrink-0">
            <Siren className="w-5 h-5 text-sky-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-200">Emergency Services</p>
            <p className="text-xs text-slate-500">Manage responders</p>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-500 ml-auto group-hover:text-sky-400 transition-colors" />
        </Link>
      </div>
    </div>
  );
}

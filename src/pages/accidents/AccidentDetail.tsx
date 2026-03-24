import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  MapPin, Calendar, User, Phone, Mail, Car, AlertCircle,
  ArrowLeft, Siren, Edit2, CheckCircle
} from 'lucide-react';
import { accidentsApi } from '../../api/accidents';
import { Badge, Button, PageLoader, Modal, Select } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import type { AccidentStatus } from '../../types';
import { format } from 'date-fns';

const severityColors: Record<string, string> = {
  minor: '#10b981', moderate: '#f59e0b', severe: '#f97316', fatal: '#ef4444',
};

const STATUS_OPTIONS = [
  { value: 'submitted', label: 'Submitted' },
  { value: 'under_review', label: 'Under Review' },
  { value: 'verified', label: 'Verified' },
  { value: 'dispatched', label: 'Dispatched' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' },
  { value: 'rejected', label: 'Rejected' },
];

const statusVariant = (s: string): 'success' | 'warning' | 'danger' | 'info' | 'default' | 'purple' => {
  const m: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'default' | 'purple'> = {
    submitted: 'info', under_review: 'warning', verified: 'purple',
    dispatched: 'warning', resolved: 'success', closed: 'default',
    rejected: 'danger', duplicate: 'default',
  };
  return m[s] || 'default';
};

function InfoRow({ label, value }: { label: string; value?: string | number | null }) {
  if (!value && value !== 0) return null;
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-slate-500 uppercase tracking-wide font-medium">{label}</span>
      <span className="text-sm text-slate-200">{value}</span>
    </div>
  );
}

export function AccidentDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [statusModal, setStatusModal] = useState(false);
  const [newStatus, setNewStatus] = useState<AccidentStatus>('submitted');

  const { data: accident, isLoading } = useQuery({
    queryKey: ['accident', id],
    queryFn: () => accidentsApi.getOne(id!),
    enabled: !!id,
  });

  const statusMutation = useMutation({
    mutationFn: (status: AccidentStatus) => accidentsApi.updateStatus(id!, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['accident', id] });
      qc.invalidateQueries({ queryKey: ['accidents'] });
      setStatusModal(false);
    },
  });

  if (isLoading) return <PageLoader />;
  if (!accident) return <div className="text-slate-400 text-center py-16">Accident not found</div>;

  const canEdit = user?.role === 'admin' || user?.role === 'officer';

  return (
    <div className="space-y-5 max-w-4xl">
      {/* Back + Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-xl bg-slate-700/50 flex items-center justify-center text-slate-400 hover:text-slate-200 hover:bg-slate-700 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-lg font-bold text-slate-100">#{accident.reportNumber}</h2>
            <p className="text-xs text-slate-500">{accident.incidentType || 'Traffic Accident'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={statusVariant(accident.status)}>
            {accident.status.replace('_', ' ')}
          </Badge>
          {canEdit && (
            <Button
              variant="outline"
              size="sm"
              icon={<Edit2 className="w-3.5 h-3.5" />}
              onClick={() => { setNewStatus(accident.status); setStatusModal(true); }}
            >
              Update Status
            </Button>
          )}
        </div>
      </div>

      {/* AI Score Banner */}
      {accident.aiSeverityScore != null && (
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-semibold text-slate-200">AI Severity Analysis</p>
            <span
              className="text-lg font-bold"
              style={{ color: accident.aiSeverityScore > 70 ? '#ef4444' : accident.aiSeverityScore > 40 ? '#f97316' : '#10b981' }}
            >
              {accident.aiSeverityScore}/100
            </span>
          </div>
          <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${accident.aiSeverityScore}%`,
                background: accident.aiSeverityScore > 70 ? '#ef4444' : accident.aiSeverityScore > 40 ? '#f97316' : '#10b981',
              }}
            />
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {accident.aiSeverityScore > 70 ? 'Critical — All emergency services dispatched' :
             accident.aiSeverityScore > 50 ? 'High — Police + Ambulance dispatched' :
             accident.aiSeverityScore > 30 ? 'Medium — Police dispatched' : 'Low — Notification only'}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Incident Details */}
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400" /> Incident Details
          </h3>
          <InfoRow label="Severity" value={accident.severity} />
          <InfoRow label="Type" value={accident.incidentType} />
          <InfoRow label="Description" value={accident.description} />
          <InfoRow label="Vehicles Involved" value={accident.numberOfVehicles} />
          <InfoRow label="Injuries" value={accident.numberOfInjuries} />
          <InfoRow label="Fatalities" value={accident.numberOfFatalities} />
          <InfoRow label="Visible Injuries" value={accident.visibleInjuries} />
          <InfoRow label="Weather" value={accident.weatherConditions} />
          <InfoRow label="Road Conditions" value={accident.roadConditions} />
          {accident.hazardsPresent?.length > 0 && (
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide font-medium mb-2">Hazards Present</p>
              <div className="flex flex-wrap gap-1.5">
                {accident.hazardsPresent.map((h) => (
                  <span key={h} className="text-xs bg-amber-500/15 text-amber-400 px-2 py-0.5 rounded-full">{h}</span>
                ))}
              </div>
            </div>
          )}
          <div
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
            style={{ background: `${severityColors[accident.severity]}20`, color: severityColors[accident.severity] }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: severityColors[accident.severity] }} />
            {accident.severity} severity
          </div>
        </div>

        {/* Location & Reporter */}
        <div className="space-y-4">
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-sky-400" /> Location
            </h3>
            <InfoRow label="Address" value={accident.locationAddress} />
            <InfoRow label="Landmark" value={accident.landmark} />
            <InfoRow label="Coordinates" value={`${accident.latitude}, ${accident.longitude}`} />
            <InfoRow label="Date" value={accident.accidentDate ? format(new Date(accident.accidentDate), 'PPpp') : undefined} />
          </div>

          <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <User className="w-4 h-4 text-emerald-400" /> Reporter Info
            </h3>
            <InfoRow label="Name" value={accident.reporterName || accident.reportedBy?.fullName} />
            <InfoRow label="Role" value={accident.reporterRoleInIncident} />
            <div className="flex items-center gap-1.5 text-sm text-slate-300">
              <Phone className="w-3.5 h-3.5 text-slate-500" />
              {accident.reporterPhone || '—'}
            </div>
            <div className="flex items-center gap-1.5 text-sm text-slate-300">
              <Mail className="w-3.5 h-3.5 text-slate-500" />
              {accident.reporterEmail || '—'}
            </div>
          </div>

          {accident.assignedOfficer && (
            <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-5 space-y-2">
              <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                <Siren className="w-4 h-4 text-amber-400" /> Assigned Officer
              </h3>
              <p className="text-sm text-slate-200">{accident.assignedOfficer.fullName}</p>
              <p className="text-xs text-slate-500">{accident.assignedOfficer.email}</p>
            </div>
          )}
        </div>
      </div>

      {/* Timestamps */}
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2 mb-3">
          <Calendar className="w-4 h-4 text-purple-400" /> Timeline
        </h3>
        <div className="flex flex-wrap gap-6">
          <InfoRow label="Submitted At" value={accident.submittedAt ? format(new Date(accident.submittedAt), 'PPpp') : undefined} />
          <InfoRow label="Created" value={format(new Date(accident.createdAt), 'PPpp')} />
          <InfoRow label="Last Updated" value={format(new Date(accident.updatedAt), 'PPpp')} />
        </div>
      </div>

      {/* Update Status Modal */}
      <Modal isOpen={statusModal} onClose={() => setStatusModal(false)} title="Update Accident Status" size="sm">
        <div className="space-y-4">
          <Select
            label="New Status"
            options={STATUS_OPTIONS}
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value as AccidentStatus)}
          />
          <div className="flex gap-2 justify-end">
            <Button variant="secondary" onClick={() => setStatusModal(false)}>Cancel</Button>
            <Button
              loading={statusMutation.isPending}
              icon={<CheckCircle className="w-4 h-4" />}
              onClick={() => statusMutation.mutate(newStatus)}
            >
              Update
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

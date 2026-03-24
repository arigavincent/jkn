import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import {
  MapPin, User, Phone, Mail, AlertTriangle, Upload, X,
  CheckCircle, Zap, Camera, Navigation
} from 'lucide-react';
import { accidentsApi } from '../../api/accidents';
import { Button, Input, Textarea, Select } from '../../components/ui';
import type { Accident } from '../../types';

interface ReportForm {
  description: string;
  locationAddress: string;
  latitude: string;
  longitude: string;
  reporterName?: string;
  reporterPhone?: string;
  reporterEmail?: string;
  reporterRoleInIncident?: string;
  incidentType?: string;
  visibleInjuries?: string;
}

const HAZARD_OPTIONS = [
  'fuel spill', 'fire', 'downed power lines', 'debris on road',
  'traffic obstruction', 'chemical hazard', 'structural damage',
];

const INCIDENT_TYPES = [
  { value: '', label: 'Select type...' },
  { value: 'collision', label: 'Vehicle Collision' },
  { value: 'pedestrian', label: 'Pedestrian Accident' },
  { value: 'motorcycle', label: 'Motorcycle Accident' },
  { value: 'hit_and_run', label: 'Hit and Run' },
  { value: 'rollover', label: 'Vehicle Rollover' },
  { value: 'other', label: 'Other' },
];

const ROLE_OPTIONS = [
  { value: '', label: 'Select role...' },
  { value: 'witness', label: 'Witness' },
  { value: 'victim', label: 'Victim' },
  { value: 'first_responder', label: 'First Responder' },
  { value: 'bystander', label: 'Bystander' },
];

export function ReportAccident() {
  const [images, setImages] = useState<File[]>([]);
  const [selectedHazards, setSelectedHazards] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState<Accident | null>(null);
  const [error, setError] = useState('');
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ReportForm>();

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const newFiles = Array.from(files).filter((f) => f.type.startsWith('image/'));
    setImages((prev) => [...prev, ...newFiles].slice(0, 10));
  };

  const toggleHazard = (h: string) => {
    setSelectedHazards((prev) => prev.includes(h) ? prev.filter((x) => x !== h) : [...prev, h]);
  };

  const getLocation = () => {
    setIsGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setValue('latitude', pos.coords.latitude.toString());
        setValue('longitude', pos.coords.longitude.toString());
        setIsGettingLocation(false);
      },
      () => setIsGettingLocation(false)
    );
  };

  const onSubmit = async (data: ReportForm) => {
    setError('');
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([k, v]) => v && formData.append(k, v));
      selectedHazards.forEach((h) => formData.append('hazardsPresent[]', h));
      images.forEach((img) => formData.append('images', img));
      const result = await accidentsApi.reportPublic(formData);
      setSubmitted(result);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string | string[] } } };
      const msg = e.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join(', ') : msg || 'Failed to submit report. Please try again.');
    }
  };

  if (submitted) {
    return (
      <div className="max-w-lg mx-auto mt-8">
        <div className="bg-slate-800/50 border border-emerald-500/30 rounded-3xl p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-emerald-400" />
          </div>
          <h2 className="text-xl font-bold text-slate-100 mb-2">Report Submitted!</h2>
          <p className="text-slate-400 text-sm mb-4">
            Your accident report has been received and is being processed by our AI system.
          </p>
          <div className="bg-slate-700/50 rounded-xl p-4 text-left mb-6 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Report Number</span>
              <span className="text-slate-100 font-semibold">#{submitted.reportNumber}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Status</span>
              <span className="text-sky-400 capitalize">{submitted.status.replace('_', ' ')}</span>
            </div>
            {submitted.aiSeverityScore != null && (
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">AI Severity Score</span>
                <span
                  style={{ color: submitted.aiSeverityScore > 70 ? '#ef4444' : submitted.aiSeverityScore > 40 ? '#f97316' : '#10b981' }}
                  className="font-semibold"
                >
                  {submitted.aiSeverityScore}/100
                </span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Severity</span>
              <span className="text-slate-200 capitalize">{submitted.severity}</span>
            </div>
          </div>
          <p className="text-xs text-slate-500 mb-4">
            Emergency services have been automatically notified based on the AI severity analysis.
          </p>
          <Button onClick={() => setSubmitted(null)} variant="secondary" className="w-full">
            Submit Another Report
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-rose-900/40 to-orange-900/30 border border-rose-700/30 rounded-2xl p-5 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100">Report an Accident</h2>
            <p className="text-xs text-slate-400">AI-powered analysis · Auto emergency dispatch</p>
          </div>
          <div className="ml-auto flex items-center gap-1.5 bg-rose-500/10 border border-rose-500/20 rounded-lg px-2.5 py-1">
            <Zap className="w-3.5 h-3.5 text-rose-400" />
            <span className="text-xs text-rose-400 font-medium">AI Enabled</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 mb-4 text-red-400 text-sm flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Incident Description */}
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-slate-200">Incident Information</h3>
          <Select
            label="Incident Type"
            options={INCIDENT_TYPES}
            {...register('incidentType')}
          />
          <Textarea
            label="Description *"
            placeholder="Describe what happened in detail — number of vehicles, what you saw, injuries observed..."
            rows={4}
            error={errors.description?.message}
            {...register('description', { required: 'Description is required' })}
          />
          <Textarea
            label="Visible Injuries"
            placeholder="Describe any visible injuries to persons involved..."
            rows={2}
            {...register('visibleInjuries')}
          />
          {/* Hazards */}
          <div>
            <label className="text-sm font-medium text-slate-300 block mb-2">Hazards Present</label>
            <div className="flex flex-wrap gap-2">
              {HAZARD_OPTIONS.map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => toggleHazard(h)}
                  className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                    selectedHazards.includes(h)
                      ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                      : 'bg-slate-700/50 border-slate-600/50 text-slate-400 hover:border-slate-500'
                  }`}
                >
                  {h}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Location */}
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-sky-400" /> Location
            </h3>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              icon={<Navigation className="w-3.5 h-3.5" />}
              loading={isGettingLocation}
              onClick={getLocation}
            >
              Use My Location
            </Button>
          </div>
          <Input
            label="Address / Location *"
            placeholder="123 Main Street, City, State"
            icon={<MapPin className="w-4 h-4" />}
            error={errors.locationAddress?.message}
            {...register('locationAddress', { required: 'Location is required' })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Latitude *"
              type="number"
              step="any"
              placeholder="37.7749"
              error={errors.latitude?.message}
              {...register('latitude', { required: 'Latitude is required' })}
            />
            <Input
              label="Longitude *"
              type="number"
              step="any"
              placeholder="-122.4194"
              error={errors.longitude?.message}
              {...register('longitude', { required: 'Longitude is required' })}
            />
          </div>
        </div>

        {/* Images */}
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Camera className="w-4 h-4 text-purple-400" /> Scene Photos
            <span className="text-xs text-slate-500 font-normal">(optional, max 10 — improves AI analysis)</span>
          </h3>
          <div
            className="border-2 border-dashed border-slate-600/50 rounded-xl p-6 text-center cursor-pointer hover:border-rose-500/50 hover:bg-rose-500/5 transition-all"
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); handleFiles(e.dataTransfer.files); }}
          >
            <Upload className="w-8 h-8 text-slate-500 mx-auto mb-2" />
            <p className="text-sm text-slate-400">Drop images here or click to browse</p>
            <p className="text-xs text-slate-600 mt-1">JPG, PNG, WEBP up to 10MB each</p>
            <input ref={fileRef} type="file" multiple accept="image/*" className="hidden" onChange={(e) => handleFiles(e.target.files)} />
          </div>
          {images.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {images.map((img, i) => (
                <div key={i} className="relative group">
                  <img
                    src={URL.createObjectURL(img)}
                    className="w-full h-20 object-cover rounded-lg"
                    alt={`Scene ${i + 1}`}
                  />
                  <button
                    type="button"
                    onClick={() => setImages((prev) => prev.filter((_, j) => j !== i))}
                    className="absolute top-1 right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-3 h-3 text-white" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Reporter */}
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <User className="w-4 h-4 text-emerald-400" /> Your Information
            <span className="text-xs text-slate-500 font-normal">(optional)</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Your Name"
              placeholder="John Doe"
              icon={<User className="w-4 h-4" />}
              {...register('reporterName')}
            />
            <Select
              label="Your Role"
              options={ROLE_OPTIONS}
              {...register('reporterRoleInIncident')}
            />
            <Input
              label="Phone"
              type="tel"
              placeholder="+1234567890"
              icon={<Phone className="w-4 h-4" />}
              {...register('reporterPhone')}
            />
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              icon={<Mail className="w-4 h-4" />}
              {...register('reporterEmail')}
            />
          </div>
        </div>

        <Button type="submit" loading={isSubmitting} size="lg" className="w-full" icon={<Zap className="w-4 h-4" />}>
          Submit Report & Dispatch Emergency Services
        </Button>
      </form>
    </div>
  );
}

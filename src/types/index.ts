// ─── User & Auth ────────────────────────────────────────────────────────────

export type UserRole = 'admin' | 'user' | 'officer' | 'emergency_responder';

export interface User {
  id: string;
  fullName: string;
  email: string;
  username: string;
  phoneNumber?: string;
  role: UserRole;
  image_url?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface Session {
  id: string;
  userId: string;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
  expiresAt: string;
}

// ─── Accidents ──────────────────────────────────────────────────────────────

export type AccidentSeverity = 'minor' | 'moderate' | 'severe' | 'fatal';
export type AccidentStatus =
  | 'submitted'
  | 'under_review'
  | 'verified'
  | 'dispatched'
  | 'resolved'
  | 'closed'
  | 'rejected'
  | 'duplicate';

export interface Accident {
  id: string;
  reportNumber: string;
  description: string;
  incidentType?: string;
  severity: AccidentSeverity;
  status: AccidentStatus;
  latitude: number;
  longitude: number;
  locationAddress: string;
  landmark?: string;
  accidentDate: string;
  weatherConditions?: string;
  roadConditions?: string;
  numberOfVehicles: number;
  numberOfInjuries: number;
  visibleInjuries?: string;
  numberOfFatalities: number;
  hazardsPresent: string[];
  reportedById?: string;
  reportedBy?: User;
  reporterName?: string;
  reporterPhone?: string;
  reporterEmail?: string;
  reporterRoleInIncident?: string;
  assignedOfficerId?: string;
  assignedOfficer?: User;
  verificationNotes?: string;
  priorityScore?: number;
  closureNotes?: string;
  aiSeverityScore?: number;
  submittedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AccidentStatistics {
  total: number;
  byStatus: Record<AccidentStatus, number>;
  bySeverity: Record<AccidentSeverity, number>;
  avgAiScore?: number;
}

export interface PublicAccidentReport {
  description: string;
  locationAddress: string;
  latitude: number;
  longitude: number;
  reporterName?: string;
  reporterPhone?: string;
  reporterEmail?: string;
  reporterRoleInIncident?: string;
  incidentType?: string;
  visibleInjuries?: string;
  hazardsPresent?: string[];
  images?: File[];
}

// ─── Emergency Services ─────────────────────────────────────────────────────

export type ServiceType = 'police' | 'ambulance' | 'fire_department' | 'tow_truck' | 'other';
export type ServiceStatus =
  | 'requested'
  | 'dispatched'
  | 'accepted'
  | 'en_route'
  | 'on_scene'
  | 'completed'
  | 'cancelled';

export interface EmergencyService {
  id: string;
  accidentId: string;
  accident?: Accident;
  type: ServiceType;
  status: ServiceStatus;
  serviceProvider: string;
  contactNumber: string;
  dispatchedAt?: string;
  acceptedAt?: string;
  arrivedAt?: string;
  completedAt?: string;
  responderId?: string;
  responder?: User;
  notes?: string;
  eta?: string;
  outcome?: string;
  escalationReason?: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Dispatch ───────────────────────────────────────────────────────────────

export interface DispatchStats {
  active: number;
  completed: number;
  total: number;
  avgResponseTime: number | null;
}

// ─── Vehicles ───────────────────────────────────────────────────────────────

export type VehicleType = 'car' | 'truck' | 'motorcycle' | 'bus' | 'van' | 'bicycle' | 'other';

export interface Vehicle {
  id: string;
  accidentId: string;
  licensePlate: string;
  make: string;
  model: string;
  year?: number;
  color?: string;
  type: VehicleType;
  driverName: string;
  driverLicenseNumber?: string;
  driverPhone?: string;
  insuranceCompany?: string;
  insurancePolicyNumber?: string;
  damage?: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Notifications ──────────────────────────────────────────────────────────

export type NotificationType =
  | 'accident_reported'
  | 'accident_assigned'
  | 'status_update'
  | 'emergency_alert'
  | 'system_notification';

export type NotificationPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Notification {
  id: string;
  userId?: string;
  user?: User;
  type: NotificationType;
  title: string;
  message: string;
  priority: NotificationPriority;
  accidentId?: string;
  accident?: Accident;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

// ─── API Pagination ─────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface UserStats {
  total: number;
  byRole: Record<UserRole, number>;
  active: number;
  inactive: number;
}

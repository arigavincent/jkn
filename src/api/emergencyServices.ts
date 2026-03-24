import api from './axios';
import type { EmergencyService, ServiceStatus } from '../types';

export const emergencyServicesApi = {
  getAll: () => api.get<EmergencyService[]>('/emergency-services').then((r) => r.data),

  getOne: (id: string) =>
    api.get<EmergencyService>(`/emergency-services/${id}`).then((r) => r.data),

  getByAccident: (accidentId: string) =>
    api
      .get<EmergencyService[]>(`/emergency-services/accident/${accidentId}`)
      .then((r) => r.data),

  getByResponder: (responderId: string) =>
    api
      .get<EmergencyService[]>(`/emergency-services/responder/${responderId}`)
      .then((r) => r.data),

  updateStatus: (id: string, status: ServiceStatus) =>
    api
      .patch<EmergencyService>(`/emergency-services/${id}/status`, { status })
      .then((r) => r.data),

  assignResponder: (id: string, responderId: string) =>
    api
      .patch<EmergencyService>(`/emergency-services/${id}/assign-responder`, { responderId })
      .then((r) => r.data),

  accept: (id: string, responderId: string) =>
    api
      .patch<EmergencyService>(`/emergency-services/${id}/accept`, { responderId })
      .then((r) => r.data),

  updateEta: (id: string, eta: string) =>
    api.patch<EmergencyService>(`/emergency-services/${id}/eta`, { eta }).then((r) => r.data),

  resolve: (id: string, outcome?: string, notes?: string) =>
    api
      .patch<EmergencyService>(`/emergency-services/${id}/resolve`, { outcome, notes })
      .then((r) => r.data),

  escalate: (id: string, reason: string) =>
    api
      .patch<EmergencyService>(`/emergency-services/${id}/escalate`, { reason })
      .then((r) => r.data),

  remove: (id: string) => api.delete(`/emergency-services/${id}`).then((r) => r.data),
};

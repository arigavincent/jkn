import api from './axios';
import type { EmergencyService, DispatchStats } from '../types';

export const dispatchApi = {
  getActive: () => api.get<EmergencyService[]>('/dispatch/active').then((r) => r.data),

  getPending: () => api.get<EmergencyService[]>('/dispatch/pending').then((r) => r.data),

  getCompleted: () => api.get<EmergencyService[]>('/dispatch/completed').then((r) => r.data),

  getStatistics: () => api.get<DispatchStats>('/dispatch/statistics').then((r) => r.data),

  getByAccident: (accidentId: string) =>
    api.get<EmergencyService[]>(`/dispatch/accident/${accidentId}`).then((r) => r.data),

  manualDispatch: (data: {
    accidentId: string;
    userId: string;
    severity: number;
    latitude: number;
    longitude: number;
  }) => api.post<EmergencyService[]>('/dispatch/manual', data).then((r) => r.data),
};

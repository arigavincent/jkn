import api from './axios';
import type { Accident, AccidentStatus, AccidentStatistics } from '../types';

export const accidentsApi = {
  getAll: () => api.get<Accident[]>('/accidents').then((r) => r.data),

  getOne: (id: string) => api.get<Accident>(`/accidents/${id}`).then((r) => r.data),

  getByReportNumber: (reportNumber: string) =>
    api.get<Accident>(`/accidents/report/${reportNumber}`).then((r) => r.data),

  getByStatus: (status: AccidentStatus) =>
    api.get<Accident[]>(`/accidents/status/${status}`).then((r) => r.data),

  getStatistics: () => api.get<AccidentStatistics>('/accidents/statistics').then((r) => r.data),

  reportPublic: (formData: FormData) =>
    api
      .post<Accident>('/accidents/report', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data),

  updateStatus: (id: string, status: AccidentStatus) =>
    api.patch<Accident>(`/accidents/${id}/status`, { status }).then((r) => r.data),

  assignOfficer: (id: string, officerId: string) =>
    api.patch<Accident>(`/accidents/${id}/assign-officer`, { officerId }).then((r) => r.data),

  update: (id: string, data: Partial<Accident>) =>
    api.patch<Accident>(`/accidents/${id}`, data).then((r) => r.data),

  remove: (id: string) => api.delete(`/accidents/${id}`).then((r) => r.data),
};

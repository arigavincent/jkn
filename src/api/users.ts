import api from './axios';
import type { User, UserRole, UserStats } from '../types';

export const usersApi = {
  getAll: (params?: { role?: UserRole; isActive?: boolean; search?: string; page?: number; limit?: number }) =>
    api.get<{ data: User[]; total: number; page: number; totalPages: number }>('/users', { params }).then((r) => r.data),

  getOne: (id: string) => api.get<User>(`/users/${id}`).then((r) => r.data),

  getStats: () => api.get<UserStats>('/users/stats').then((r) => r.data),

  getActive: () => api.get<User[]>('/users/active').then((r) => r.data),

  getByRole: (role: UserRole) => api.get<User[]>(`/users/role/${role}`).then((r) => r.data),

  update: (id: string, data: Partial<User>) =>
    api.patch<User>(`/users/${id}`, data).then((r) => r.data),

  activate: (id: string) => api.patch<User>(`/users/${id}/activate`).then((r) => r.data),

  deactivate: (id: string) => api.patch<User>(`/users/${id}/deactivate`).then((r) => r.data),

  remove: (id: string) => api.delete(`/users/${id}`).then((r) => r.data),
};

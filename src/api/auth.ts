import api from './axios';
import type { AuthResponse, User, Session } from '../types';

export const authApi = {
  signin: (email: string, password: string) =>
    api.post<AuthResponse>('/auth/signin', { email, password }).then((r) => r.data),

  signup: (data: {
    fullName: string;
    email: string;
    username: string;
    password: string;
    phoneNumber?: string;
  }) => api.post<User>('/users', data).then((r) => r.data),

  logout: () => api.post('/auth/logout').then((r) => r.data),

  getProfile: () => api.get<User>('/auth/profile').then((r) => r.data),

  updateProfile: (data: Partial<User>) =>
    api.patch<User>('/auth/profile', data).then((r) => r.data),

  changePassword: (currentPassword: string, newPassword: string) =>
    api.post('/auth/change-password', { currentPassword, newPassword }).then((r) => r.data),

  forgotPassword: (email: string) =>
    api.post('/auth/forgot-password', { email }).then((r) => r.data),

  resetPassword: (token: string, newPassword: string, confirmPassword: string) =>
    api.post('/auth/reset-password', { token, newPassword, confirmPassword }).then((r) => r.data),

  getSessions: () => api.get<Session[]>('/auth/sessions').then((r) => r.data),

  logoutSession: (sessionId: string) =>
    api.delete(`/auth/sessions/${sessionId}`).then((r) => r.data),

  logoutAllSessions: () => api.delete('/auth/sessions').then((r) => r.data),
};

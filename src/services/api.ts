import { AppDatabase } from '../types';

const API_BASE = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

export const api = {
  bootstrap: () => request<AppDatabase>('/bootstrap'),
  resetDemo: (user?: string, role?: string) =>
    request<AppDatabase>('/reset-demo', { method: 'POST', body: JSON.stringify({ user, role }) }),
  checkSimilarity: (payload: { ward: string; category: string; location: string }) =>
    request<{ hasSimilar: boolean; matches: AppDatabase['complaints'] }>('/complaints/check-similarity', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  createComplaint: (payload: Record<string, unknown>) =>
    request('/complaints', { method: 'POST', body: JSON.stringify(payload) }),
  updateComplaint: (id: string, payload: Record<string, unknown>) =>
    request(`/complaints/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  detectImage: (payload: Record<string, unknown>) =>
    request('/detect', { method: 'POST', body: JSON.stringify(payload) }),
  predictRisk: (payload: Record<string, unknown>) =>
    request('/predict', { method: 'POST', body: JSON.stringify(payload) }),
  createWorkOrder: (payload: Record<string, unknown>) =>
    request('/work-orders', { method: 'POST', body: JSON.stringify(payload) }),
  updateWorkOrder: (id: string, payload: Record<string, unknown>) =>
    request(`/work-orders/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  createInspection: (payload: Record<string, unknown>) =>
    request('/inspections', { method: 'POST', body: JSON.stringify(payload) }),
  createUser: (payload: Record<string, unknown>) =>
    request('/users', { method: 'POST', body: JSON.stringify(payload) }),
  updateUser: (id: string, payload: Record<string, unknown>) =>
    request(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  markNotificationRead: (id: string, read = true) =>
    request(`/notifications/${id}/read`, { method: 'PATCH', body: JSON.stringify({ read }) }),
  markAllNotificationsRead: () => request('/notifications/mark-all-read', { method: 'POST' }),
  logAudit: (payload: Record<string, unknown>) =>
    request('/audit', { method: 'POST', body: JSON.stringify(payload) }),
  importRecords: (payload: { target: 'locations' | 'complaints'; records: Record<string, unknown>[]; user?: string; role?: string }) =>
    request<{ imported: number }>('/import', { method: 'POST', body: JSON.stringify(payload) }),
};

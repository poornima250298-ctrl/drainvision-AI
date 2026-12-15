import { AppDatabase } from '../types';

const RAW_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
export const API_BASE = RAW_BASE_URL ? `${RAW_BASE_URL}/api` : '/api';
export const IS_API_CONFIGURED = Boolean(RAW_BASE_URL);

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
      ...options,
    });
  } catch {
    throw new Error(
      RAW_BASE_URL
        ? `Unable to reach backend at ${RAW_BASE_URL}. If hosted on Render free tier, the service may be waking up—please retry in a few seconds.`
        : 'Unable to reach the local /api backend. Ensure the API server is running or set VITE_API_BASE_URL for production.'
    );
  }

  const contentType = res.headers.get('content-type') || '';
  if (!res.ok) {
    if (contentType.includes('application/json')) {
      const err = await res.json().catch(() => ({ error: res.statusText }));
      throw new Error(err.error || err.detail || `Request failed (${res.status})`);
    }
    if (import.meta.env.PROD && !RAW_BASE_URL) {
      throw new Error(
        'Production API URL is not configured. Set VITE_API_BASE_URL in Vercel Environment Variables to your Render backend URL.'
      );
    }
    throw new Error(`Backend returned ${res.status} ${res.statusText}`);
  }

  if (!contentType.includes('application/json')) {
    throw new Error(
      'Received non-JSON response from /api. Verify VITE_API_BASE_URL points to your FastAPI backend.'
    );
  }

  return res.json();
}

export const api = {
  health: () => request<{ ok: boolean }>('/health'),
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

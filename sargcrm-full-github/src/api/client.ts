import type { AuthResponse, DashboardData, UserProfile } from '../types';

const apiBaseUrl = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || 'http://localhost:8080/api';

type RequestOptions = Omit<RequestInit, 'body'> & { body?: unknown };

async function request<T>(path: string, token?: string, options: RequestOptions = {}): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const payload = await response.json() as { message?: string; error?: string };
      message = payload.message || payload.error || message;
    } catch {
      message = response.status === 0 ? 'Cannot connect to server' : message;
    }
    const error = new Error(message) as Error & { status?: number };
    error.status = response.status;
    throw error;
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const api = {
  login: (username: string, password: string) => request<AuthResponse>('/auth/login', undefined, { method: 'POST', body: { username, password } }),
  setup: (payload: { setupToken: string; employeeId: string; displayName: string; username: string; email: string; password: string }) => request<AuthResponse>('/setup', undefined, { method: 'POST', body: payload }),
  me: (token: string) => request<UserProfile>('/auth/me', token),
  dashboard: (token: string) => request<DashboardData>('/dashboard', token),
  logout: (token: string) => request<void>('/auth/logout', token, { method: 'POST' }),
  checkIn: (token: string) => request<DashboardData['attendance']>('/attendance/check-in', token, { method: 'POST' }),
  checkOut: (token: string) => request<DashboardData['attendance']>('/attendance/check-out', token, { method: 'POST' }),
};

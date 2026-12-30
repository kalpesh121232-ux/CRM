import type { AttendanceHistory, AttendancePolicy, AttendanceReview, AttendanceSummary, AttendanceTeamMember, AuthResponse, CalendarDay, DashboardData, SetupPayload, UserCreatePayload, UserProfile, UserUpdatePayload } from '../types';

export type ApiError = Error & { status?: number };

const apiBaseUrl = ((import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:8080/api').replace(/\/$/, '');

async function request<T>(path: string, token?: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');

  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl}${path}`, { ...init, credentials: 'include', headers });
  } catch {
    const error = new Error('Cannot connect to server') as ApiError;
    error.status = 0;
    throw error;
  }

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const payload = (await response.json()) as { message?: string; error?: string };
      message = payload.message ?? payload.error ?? message;
    } catch {
      // keep default message
    }
    const error = new Error(message) as ApiError;
    error.status = response.status;
    throw error;
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export const api = {
  login: (username: string, password: string) =>
    request<AuthResponse>('/auth/login', undefined, { method: 'POST', body: JSON.stringify({ username, password }) }),
  setup: (payload: SetupPayload) =>
    request<AuthResponse>('/setup', undefined, { method: 'POST', body: JSON.stringify(payload) }),
  me: (token: string) => request<{ user: UserProfile }>('/auth/me', token),
  refresh: () => request<AuthResponse>('/auth/refresh', undefined, { method: 'POST' }),
  dashboard: (token: string) => request<DashboardData>('/dashboard', token),
  logout: (token: string) => request<void>('/auth/logout', token, { method: 'POST' }),
  changePassword: (token: string, currentPassword: string, newPassword: string) =>
    request<void>('/auth/password', token, { method: 'POST', body: JSON.stringify({ currentPassword, newPassword }) }),
  users: (token: string, search = '') =>
    request<UserProfile[]>(`/users${search ? `?search=${encodeURIComponent(search)}` : ''}`, token),
  createUser: (token: string, payload: UserCreatePayload) =>
    request<UserProfile>('/users', token, { method: 'POST', body: JSON.stringify(payload) }),
  updateUser: (token: string, userId: string, payload: UserUpdatePayload) =>
    request<UserProfile>(`/users/${encodeURIComponent(userId)}`, token, { method: 'PUT', body: JSON.stringify(payload) }),
  resetUserPassword: (token: string, userId: string) =>
    request<{ temporaryPassword: string }>(`/users/${encodeURIComponent(userId)}/reset-password`, token, { method: 'POST' }),
  checkIn: (token: string) => request<AttendanceSummary>('/attendance/check-in', token, { method: 'POST' }),
  checkOut: (token: string) => request<AttendanceSummary>('/attendance/check-out', token, { method: 'POST' }),
  attendanceHistory: (token: string, from: string, to: string) =>
    request<AttendanceHistory[]>(`/attendance/history?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`, token),
  attendanceTeam: (token: string, date: string) =>
    request<AttendanceTeamMember[]>(`/attendance/team?date=${encodeURIComponent(date)}`, token),
  attendanceTeamCsv: async (token: string, date: string) => {
    const response = await fetch(`${apiBaseUrl}/attendance/team/export?date=${encodeURIComponent(date)}`, {
      credentials: 'include',
      headers: { Accept: 'text/csv', Authorization: `Bearer ${token}` },
    });
    if (!response.ok) {
      let message = `Request failed with status ${response.status}`;
      try {
        const payload = (await response.json()) as { message?: string; error?: string };
        message = payload.message ?? payload.error ?? message;
      } catch {
        // Keep the HTTP status message for non-JSON responses.
      }
      const error = new Error(message) as ApiError;
      error.status = response.status;
      throw error;
    }
    return response.blob();
  },
  attendanceSummary: (token: string, weekOf?: string) =>
    request<AttendanceSummary>(`/attendance/summary${weekOf ? `?weekOf=${encodeURIComponent(weekOf)}` : ''}`, token),
  attendanceReviews: (token: string) => request<AttendanceReview[]>('/attendance/reviews', token),
  correctOvertime: (token: string, sessionId: string, correctedCheckOutAt: string, reason: string) =>
    request<AttendanceHistory>(`/attendance/${encodeURIComponent(sessionId)}/correction`, token, {
      method: 'PUT',
      body: JSON.stringify({ correctedCheckOutAt, reason }),
    }),
  attendancePolicy: (token: string) => request<AttendancePolicy>('/attendance/policy', token),
  updateAttendancePolicy: (token: string, policy: Omit<AttendancePolicy, 'timezone'>) =>
    request<AttendancePolicy>('/attendance/policy', token, { method: 'PUT', body: JSON.stringify(policy) }),
  calendarMonth: (token: string, month: string) =>
    request<CalendarDay[]>(`/calendar?month=${encodeURIComponent(month)}`, token),
  setCalendarDay: (token: string, date: string, dayType: CalendarDay['dayType'], label: string) =>
    request<CalendarDay>(`/calendar/${encodeURIComponent(date)}`, token, {
      method: 'PUT',
      body: JSON.stringify({ dayType, label }),
    }),
  removeCalendarDay: (token: string, date: string) =>
    request<void>(`/calendar/${encodeURIComponent(date)}`, token, { method: 'DELETE' }),
};

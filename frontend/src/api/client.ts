import type { AttendanceHistory, AttendancePolicy, AttendanceReview, AttendanceSummary, AttendanceTeamMember, AuthResponse, CalendarDay, ChatMessage, ConversationSummary, DashboardData, DirectoryUser, FeedRecord, LeaveBalance, LeavePolicy, LeaveRequestRecord, LeaveStatus, LeaveType, NotificationItem, SetupPayload, UnreadCounts, UserCreatePayload, UserProfile, UserUpdatePayload } from '../types';

export type ApiError = Error & { status?: number };

const apiBaseUrl = ((import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:8080/api').replace(/\/$/, '');
export const webSocketUrl = `${apiBaseUrl.replace(/\/api$/, '').replace(/^http/, 'ws')}/ws`;

async function request<T>(path: string, token?: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const isFormData = typeof FormData !== 'undefined' && init.body instanceof FormData;
  if (init.body && !isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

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
  attendanceTeamCsv: (token: string, date: string) =>
    download(`/attendance/team/export?date=${encodeURIComponent(date)}`, token, 'text/csv'),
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
  leaveBalances: (token: string, year: number, userId?: string) =>
    request<LeaveBalance[]>(`/leave/balances?year=${year}${userId ? `&userId=${encodeURIComponent(userId)}` : ''}`, token),
  leaveRequests: (token: string) => request<LeaveRequestRecord[]>('/leave/requests', token),
  applyForLeave: (
    token: string,
    payload: { leaveType: LeaveType; startDate: string; endDate: string; reason: string },
    certificate?: File
  ) => {
    const form = new FormData();
    form.append('request', new Blob([JSON.stringify(payload)], { type: 'application/json' }));
    if (certificate) form.append('medicalCertificate', certificate);
    return request<LeaveRequestRecord>('/leave/requests', token, { method: 'POST', body: form });
  },
  decideLeave: (token: string, requestId: string, status: Exclude<LeaveStatus, 'PENDING'>, note: string) =>
    request<LeaveRequestRecord>(`/leave/requests/${encodeURIComponent(requestId)}/decision`, token, {
      method: 'PUT',
      body: JSON.stringify({ status, note }),
    }),
  leavePolicy: (token: string) => request<LeavePolicy>('/leave/policy', token),
  updateLeavePolicy: (token: string, policy: LeavePolicy) =>
    request<LeavePolicy>('/leave/policy', token, { method: 'PUT', body: JSON.stringify(policy) }),
  leaveAttachment: (token: string, attachmentId: string) =>
    download(`/leave/attachments/${encodeURIComponent(attachmentId)}`, token),
  conversations: (token: string) => request<ConversationSummary[]>('/messages/conversations', token),
  messageDirectory: (token: string) => request<DirectoryUser[]>('/messages/directory', token),
  openConversation: (token: string, recipientId: string) =>
    request<ConversationSummary>('/messages/conversations', token, {
      method: 'POST',
      body: JSON.stringify({ recipientId }),
    }),
  conversationMessages: (token: string, conversationId: string) =>
    request<ChatMessage[]>(`/messages/conversations/${encodeURIComponent(conversationId)}`, token),
  sendMessage: (token: string, conversationId: string, body: string, attachment?: File) => {
    const form = new FormData();
    form.append('body', body);
    if (attachment) form.append('attachment', attachment);
    return request<ChatMessage>(`/messages/conversations/${encodeURIComponent(conversationId)}`, token, {
      method: 'POST',
      body: form,
    });
  },
  messageAttachment: (token: string, attachmentId: string) =>
    download(`/messages/attachments/${encodeURIComponent(attachmentId)}`, token),
  markMessageRead: (token: string, messageId: string) =>
    request<void>(`/messages/${encodeURIComponent(messageId)}/read`, token, { method: 'PUT' }),
  notifications: (token: string) => request<NotificationItem[]>('/notifications', token),
  unreadCounts: (token: string) => request<UnreadCounts>('/notifications/unread-count', token),
  markNotificationRead: (token: string, id: string) =>
    request<void>(`/notifications/${encodeURIComponent(id)}/read`, token, { method: 'PUT' }),
  markAllNotificationsRead: (token: string) =>
    request<void>('/notifications/read-all', token, { method: 'PUT' }),
  feed: (token: string) => request<FeedRecord[]>('/feed', token),
  createFeed: (
    token: string,
    payload: { title: string; startsAt: string; place: string; description: string }
  ) => request<FeedRecord>('/feed', token, { method: 'POST', body: JSON.stringify(payload) }),
  deleteFeed: (token: string, id: string) =>
    request<void>(`/feed/${encodeURIComponent(id)}`, token, { method: 'DELETE' }),
};

async function download(path: string, token: string, accept = 'application/octet-stream'): Promise<Blob> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    credentials: 'include',
    headers: { Accept: accept, Authorization: `Bearer ${token}` },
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
}

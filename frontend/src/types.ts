export type Role = 'ADMIN' | 'HR' | 'PROJECT_MANAGER' | 'TEAM_LEADER' | 'EMPLOYEE';

export interface UserProfile {
  id: string;
  employeeId: string;
  displayName: string;
  username: string;
  email: string;
  role: Role;
  department?: string;
  designation?: string;
  active: boolean;
  forcePasswordChange?: boolean;
}

export interface AuthResponse {
  accessToken: string;
  user: UserProfile;
}

export interface AttendanceDay {
  date: string;
  status: string;
  regularSeconds: number;
  overtimeSeconds: number;
}

export interface AttendanceSummary {
  checkedIn: boolean;
  startedAt: string | null;
  regularSecondsToday: number;
  regularSecondsThisWeek: number;
  overtimeSecondsThisWeek: number;
  weeklyTargetSeconds: number;
  week: AttendanceDay[];
}

export interface WorkforceSummary {
  total: number;
  present: number;
  absent: number;
  onProject: number;
  pendingApprovals: number;
}

export interface FeedItem {
  id: string;
  title: string;
  date: string;
  time?: string;
  place?: string;
  description?: string;
}

export interface DashboardData {
  greeting: string;
  attendance: AttendanceSummary;
  workforce: WorkforceSummary;
  feed: FeedItem[];
}

export interface SetupPayload {
  setupToken: string;
  employeeId: string;
  displayName: string;
  username: string;
  email: string;
  password: string;
}

export interface UserCreatePayload {
  employeeId: string;
  displayName: string;
  username: string;
  email: string;
  password: string;
  role: Role;
}

export interface UserUpdatePayload {
  employeeId: string;
  displayName: string;
  username: string;
  email: string;
  role: Role;
  active: boolean;
}

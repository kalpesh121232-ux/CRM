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

export interface AttendanceHistory {
  id: string;
  startedAt: string;
  checkedOutAt: string | null;
  type: 'REGULAR' | 'OVERTIME';
  closeReason: string | null;
  durationSeconds: number;
  reviewRequired: boolean;
}

export interface AttendanceTeamMember {
  userId: string;
  employeeId: string;
  displayName: string;
  role: Role;
  status: string;
  startedAt: string | null;
  checkedIn: boolean;
}

export interface AttendanceReview {
  id: string;
  userId: string;
  employeeId: string;
  displayName: string;
  startedAt: string;
  checkedOutAt: string | null;
  type: 'OVERTIME';
  closeReason: string | null;
  durationSeconds: number;
}

export interface AttendancePolicy {
  workStart: string;
  workEnd: string;
  weeklyTargetHours: number;
  lateThresholdMinutes: number;
  overtimeReviewHours: number;
  timezone: string;
}

export interface CalendarDay {
  date: string;
  dayType: 'HOLIDAY' | 'OFF_DAY' | 'WORKING_SATURDAY';
  label: string | null;
}

export type LeaveType = 'PAID' | 'SICK';
export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface LeaveBalance {
  year: number;
  leaveType: LeaveType;
  entitledDays: number;
  usedDays: number;
  pendingDays: number;
  availableDays: number;
}

export interface LeaveRequestRecord {
  id: string;
  applicantId: string;
  employeeId: string;
  applicantName: string;
  applicantRole: Role;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  requestedDays: number;
  reason: string;
  status: LeaveStatus;
  decidedByName: string | null;
  decidedAt: string | null;
  decisionNote: string | null;
  attachmentId: string | null;
  attachmentName: string | null;
  createdAt: string;
}

export interface LeavePolicy {
  paidDaysPerYear: number;
  sickDaysPerYear: number;
  sickCertificateAfterDays: number;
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
  team: AttendanceTeamMember[];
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

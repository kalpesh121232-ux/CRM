export type Role = 'ADMIN' | 'HR' | 'PROJECT_MANAGER' | 'TEAM_LEADER' | 'EMPLOYEE';

export type UserProfile = {
  id: string;
  employeeId: string;
  displayName: string;
  username: string;
  email: string;
  role: Role;
  department?: string;
  designation?: string;
  active: boolean;
};

export type AuthResponse = {
  accessToken: string;
  user: UserProfile;
};

export type DashboardData = {
  greeting: string;
  attendance: {
    checkedIn: boolean;
    startedAt: string | null;
    regularSecondsToday: number;
    regularSecondsThisWeek: number;
    overtimeSecondsThisWeek: number;
    weeklyTargetSeconds: number;
    week: Array<{ date: string; status: string; regularSeconds: number; overtimeSeconds: number }>;
  };
  workforce: {
    total: number;
    present: number;
    absent: number;
    onProject: number;
    pendingApprovals: number;
  };
  feed: Array<{ id: string; title: string; date: string; time?: string; place?: string; description?: string }>;
};

export type ApiError = Error & { status?: number };

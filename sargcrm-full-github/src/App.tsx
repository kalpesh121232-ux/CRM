import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { AppShell } from './components/AppShell';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { ModulePage } from './pages/ModulePage';
import { SetupPage } from './pages/SetupPage';
import type { Role } from './types';

function ProtectedRoute({ children, roles }: { children: React.ReactNode; roles?: Role[] }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <AppShell>{children}</AppShell>;
}

function AuthRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  return user ? <Navigate to="/" replace /> : <>{children}</>;
}

function AppRoutes() {
  return <Routes><Route path="/login" element={<AuthRoute><LoginPage /></AuthRoute>} /><Route path="/setup" element={<AuthRoute><SetupPage /></AuthRoute>} /><Route path="/" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} /><Route path="/notifications" element={<ProtectedRoute><ModulePage role="EMPLOYEE" /></ProtectedRoute>} /><Route path="/messages" element={<ProtectedRoute><ModulePage role="EMPLOYEE" /></ProtectedRoute>} /><Route path="/hiring" element={<ProtectedRoute roles={['ADMIN', 'HR']}><ModulePage role="HR" /></ProtectedRoute>} /><Route path="/onboarding" element={<ProtectedRoute roles={['ADMIN', 'HR']}><ModulePage role="HR" /></ProtectedRoute>} /><Route path="/leave" element={<ProtectedRoute><ModulePage role="EMPLOYEE" /></ProtectedRoute>} /><Route path="/attendance" element={<ProtectedRoute><ModulePage role="EMPLOYEE" /></ProtectedRoute>} /><Route path="/attendance-overview" element={<ProtectedRoute roles={['ADMIN', 'HR', 'PROJECT_MANAGER', 'TEAM_LEADER']}><ModulePage role="HR" /></ProtectedRoute>} /><Route path="/tasks" element={<ProtectedRoute><ModulePage role="EMPLOYEE" /></ProtectedRoute>} /><Route path="/performance" element={<ProtectedRoute roles={['ADMIN', 'HR', 'PROJECT_MANAGER', 'TEAM_LEADER']}><ModulePage role="HR" /></ProtectedRoute>} /><Route path="/accounts" element={<ProtectedRoute roles={['ADMIN']}><ModulePage role="ADMIN" /></ProtectedRoute>} /><Route path="/collection" element={<ProtectedRoute roles={['ADMIN']}><ModulePage role="ADMIN" /></ProtectedRoute>} /><Route path="/users" element={<ProtectedRoute roles={['ADMIN', 'HR']}><ModulePage role="HR" /></ProtectedRoute>} /><Route path="/complaints" element={<ProtectedRoute><ModulePage role="EMPLOYEE" /></ProtectedRoute>} /><Route path="*" element={<Navigate to="/" replace />} /></Routes>;
}

export default function App() { return <AuthProvider><AppRoutes /></AuthProvider>; }

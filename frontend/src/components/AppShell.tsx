import { Bell, LogOut, Menu, Settings2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { Sidebar } from './Sidebar';

function pageTitle(pathname: string): string {
  if (pathname === '/') return 'Dashboard';
  return pathname
    .slice(1)
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function AppShell({ children }: { children: ReactNode }) {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const today = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' }).format(new Date());

  return (
    <div className="app-shell">
      <Sidebar role={user?.role ?? 'EMPLOYEE'} collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} onClose={() => setMobileOpen(false)} />
      {mobileOpen && <button type="button" className="sidebar-scrim" onClick={() => setMobileOpen(false)} aria-label="Close menu" />}
      <main className="main-column">
        <header className="topbar">
          <div className="topbar-left">
            <button type="button" className="mobile-menu-button" onClick={() => setMobileOpen(true)} aria-label="Open menu">
              <Menu size={20} />
            </button>
            <div className="breadcrumbs">
              <span>Workspace</span>
              <strong>{pageTitle(location.pathname)}</strong>
            </div>
          </div>
          <div className="topbar-right">
            <span className="topbar-date">{today}</span>
            <button type="button" className="icon-button" aria-label="Notifications">
              <Bell size={17} />
              <i />
            </button>
            <div className="topbar-avatar">{user?.displayName.slice(0, 2).toUpperCase()}</div>
            <button type="button" className="icon-button" onClick={() => void signOut()} aria-label="Sign out">
              <LogOut size={17} />
            </button>
          </div>
        </header>
        <div className="page-content">{children}</div>
        <button type="button" className="floating-message">
          <Settings2 size={16} />
          Workspace
        </button>
      </main>
    </div>
  );
}

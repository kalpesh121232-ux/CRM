import { Bell, LogOut, Menu, MessageSquare } from 'lucide-react';
import { Client } from '@stomp/stompjs';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api, webSocketUrl } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { Sidebar } from './Sidebar';
import './AppShell.css';

function pageTitle(pathname: string): string {
  if (pathname === '/') return 'Dashboard';
  return pathname
    .slice(1)
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function AppShell({ children }: { children: ReactNode }) {
  const { user, token, signOut } = useAuth();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unread, setUnread] = useState({ messages: 0, notifications: 0 });
  const [unreadError, setUnreadError] = useState('');

  useEffect(() => {
    document.body.classList.toggle('mobile-menu-open', mobileOpen);
    return () => document.body.classList.remove('mobile-menu-open');
  }, [mobileOpen]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [mobileOpen]);

  const refreshUnread = useCallback(async () => {
    if (!token) return;
    try {
      setUnread(await api.unreadCounts(token));
      setUnreadError('');
    } catch (cause) {
      setUnreadError(cause instanceof Error ? cause.message : 'Unread counts could not be refreshed');
    }
  }, [token]);

  useEffect(() => {
    void refreshUnread();
    if (!token) return;
    const client = new Client({
      brokerURL: webSocketUrl,
      connectHeaders: { Authorization: `Bearer ${token}` },
      reconnectDelay: 5000,
      onConnect: () => {
        void refreshUnread();
        client.subscribe('/user/queue/notifications', () => {
          void refreshUnread();
        });
      },
    });
    client.activate();
    return () => { void client.deactivate(); };
  }, [token, refreshUnread]);

  const today = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' }).format(new Date());

  return (
    <div className="app-shell">
      <Sidebar role={user?.role ?? 'EMPLOYEE'} collapsed={collapsed} mobileOpen={mobileOpen}
        onToggle={() => setCollapsed((value) => !value)} onClose={() => setMobileOpen(false)} />
      {mobileOpen && <button type="button" className="sidebar-scrim" onClick={() => setMobileOpen(false)} aria-label="Close menu" />}
      <main className="main-column">
        <header className="topbar">
          <div className="topbar-left">
            <button type="button" className="mobile-menu-button" onClick={() => setMobileOpen((value) => !value)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen}>
              <Menu size={20} />
            </button>
            <div className="breadcrumbs">
              <span>Workspace</span>
              <strong>{pageTitle(location.pathname)}</strong>
            </div>
          </div>
          <div className="topbar-right">
            <span className="topbar-date">{unreadError || today}</span>
            <Link to="/messages" className="icon-button topbar-messages" aria-label={`Messages${unread.messages > 0 ? `, ${unread.messages} unread` : ''}`}>
              <MessageSquare size={17} />
              {unread.messages > 0 && <span className="topbar-count">{unread.messages > 99 ? '99+' : unread.messages}</span>}
            </Link>
            <Link to="/notifications" className="icon-button" aria-label="Notifications">
              <Bell size={17} />
              {unread.notifications > 0 && <span className="topbar-count">{unread.notifications > 99 ? '99+' : unread.notifications}</span>}
            </Link>
            <div className="topbar-avatar">{user?.displayName.slice(0, 2).toUpperCase()}</div>
            <button type="button" className="icon-button" onClick={() => void signOut()} aria-label="Sign out">
              <LogOut size={17} />
            </button>
          </div>
        </header>
        <div className="page-content">{children}</div>
      </main>
    </div>
  );
}

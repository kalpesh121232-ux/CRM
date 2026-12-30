import { Bell, CalendarDays, ChevronRight, LogOut, Menu, Settings2 } from 'lucide-react';
import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { Sidebar } from './Sidebar';

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const today = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date());
  const pageName = location.pathname === '/' ? 'Dashboard' : location.pathname.slice(1).split('-').map((part) => part[0].toUpperCase() + part.slice(1)).join(' ');

  return <div className="app-shell"><div className={`sidebar-layer ${sidebarOpen ? 'sidebar-layer-open' : ''}`}><Sidebar role={user?.role || 'EMPLOYEE'} collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} onClose={() => setSidebarOpen(false)} /></div>{sidebarOpen && <button className="mobile-scrim" onClick={() => setSidebarOpen(false)} aria-label="Close menu" />}<main className="main-content"><header className="topbar"><button className="mobile-menu-button" onClick={() => setSidebarOpen(true)} aria-label="Open menu"><Menu size={21} /></button><div className="breadcrumbs"><span>Workspace</span><ChevronRight size={14} /><strong>{pageName}</strong></div><div className="topbar-actions"><div className="topbar-date"><CalendarDays size={15} /><span>{today}</span></div><button className="topbar-icon" title="Notifications"><Bell size={18} /><i /></button><button className="topbar-avatar" title="Profile">{user?.displayName.slice(0, 2).toUpperCase()}</button><button className="topbar-icon topbar-signout" onClick={() => void signOut()} title="Sign out"><LogOut size={17} /></button></div></header><div className="page-content">{children}</div></main><button className="floating-message" title="Messages"><Settings2 size={16} /><span>Workspace</span></button></div>;
}

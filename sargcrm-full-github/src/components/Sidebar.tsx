import { BarChart3, Bell, BriefcaseBusiness, CalendarDays, ChevronDown, CircleDollarSign, Clock3, LayoutDashboard, MessageSquare, PanelLeftClose, PanelLeftOpen, ShieldCheck, UsersRound, type LucideIcon } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import type { Role } from '../types';

type NavigationItem = { label: string; path: string; icon: LucideIcon; roles: Role[]; group?: string };

const allRoles: Role[] = ['ADMIN', 'HR', 'PROJECT_MANAGER', 'TEAM_LEADER', 'EMPLOYEE'];
const navigation: NavigationItem[] = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard, roles: allRoles },
  { label: 'Notifications', path: '/notifications', icon: Bell, roles: allRoles },
  { label: 'Messages', path: '/messages', icon: MessageSquare, roles: allRoles },
  { label: 'Hiring', path: '/hiring', icon: UsersRound, roles: ['ADMIN', 'HR'] },
  { label: 'Onboarding', path: '/onboarding', icon: ShieldCheck, roles: ['ADMIN', 'HR'] },
  { label: 'Leave management', path: '/leave', icon: CalendarDays, roles: allRoles },
  { label: 'My attendance', path: '/attendance', icon: Clock3, roles: allRoles },
  { label: 'Attendance overview', path: '/attendance-overview', icon: UsersRound, roles: ['ADMIN', 'HR', 'PROJECT_MANAGER', 'TEAM_LEADER'] },
  { label: 'Tasks & reports', path: '/tasks', icon: BriefcaseBusiness, roles: allRoles },
  { label: 'Performance', path: '/performance', icon: BarChart3, roles: ['ADMIN', 'HR', 'PROJECT_MANAGER', 'TEAM_LEADER'] },
  { label: 'Accounts', path: '/accounts', icon: CircleDollarSign, roles: ['ADMIN'] },
  { label: 'Executive collection', path: '/collection', icon: CircleDollarSign, roles: ['ADMIN'] },
  { label: 'Users', path: '/users', icon: UsersRound, roles: ['ADMIN', 'HR'] },
  { label: 'Complaints & feedback', path: '/complaints', icon: MessageSquare, roles: allRoles },
];

export function Sidebar({ role, collapsed, onToggle, onClose }: { role: Role; collapsed: boolean; onToggle: () => void; onClose: () => void }) {
  const visibleItems = navigation.filter((item) => item.roles.includes(role));
  let previousGroup = '';
  return (
    <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <div className="sidebar-topline" />
      <div className="brand-row">
        <img className="brand-logo" src="/brand/sarg-logo.png" alt="Sarg Softech" />
        <button className="icon-button sidebar-toggle" onClick={onToggle} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
          {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
        </button>
      </div>
      {!collapsed && <div className="workspace-switcher"><div className="workspace-icon"><ShieldCheck size={15} /></div><div><span>Workspace</span><strong>Sarg Softech CRM</strong></div><ChevronDown size={15} /></div>}
      <nav className="sidebar-nav" aria-label="Main navigation">
        {visibleItems.map((item) => {
          const showGroup = item.group && item.group !== previousGroup && !collapsed;
          previousGroup = item.group || previousGroup;
          const Icon = item.icon;
          return <div key={item.path}>{showGroup && <div className="nav-group-label">{item.group}</div>}<NavLink to={item.path} onClick={onClose} end={item.path === '/'} className={({ isActive }) => `nav-item ${isActive ? 'nav-item-active' : ''}`} title={collapsed ? item.label : undefined}><Icon size={18} strokeWidth={1.8} />{!collapsed && <span>{item.label}</span>}{!collapsed && item.label === 'Notifications' && <span className="nav-badge">—</span>}</NavLink></div>;
        })}
      </nav>
    </aside>
  );
}

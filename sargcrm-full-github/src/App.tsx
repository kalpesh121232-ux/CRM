import { useEffect, useMemo, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  UsersRound,
  X,
  Zap,
} from 'lucide-react';

type NavItem = { label: string; icon: LucideIcon; group?: string };
type ActivityItem = { title: string; meta: string; tone: 'lavender' | 'peach' | 'mint' };

const navItems: NavItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'Notifications', icon: Bell },
  { label: 'Messages', icon: MessageSquare },
  { label: 'Employees', icon: UsersRound, group: 'Management' },
  { label: 'Attendance', icon: Clock3, group: 'Management' },
  { label: 'Leave Management', icon: CalendarDays, group: 'Management' },
  { label: 'Projects & Tasks', icon: BriefcaseBusiness, group: 'Project overview' },
  { label: 'Performance', icon: BarChart3, group: 'Project overview' },
  { label: 'Accounts', icon: CircleDollarSign },
];

const teamRows = [
  { name: 'Priya Sharma', role: 'HR Lead', initials: 'PS', status: 'Working', in: '09:24 AM', out: '—', regular: '07h 12m', overtime: '—', tone: 'mint' },
  { name: 'Rahul Patil', role: 'Project Manager', initials: 'RP', status: 'Working', in: '09:31 AM', out: '—', regular: '07h 05m', overtime: '—', tone: 'blue' },
  { name: 'Amit Deshmukh', role: 'Team Leader', initials: 'AD', status: 'On break', in: '09:18 AM', out: '—', regular: '06h 48m', overtime: '—', tone: 'amber' },
  { name: 'Neha Kulkarni', role: 'Employee', initials: 'NK', status: 'Checked out', in: '09:42 AM', out: '06:28 PM', regular: '08h 16m', overtime: '01h 04m', tone: 'rose' },
];

const activities: ActivityItem[] = [
  { title: 'Sprint planning', meta: 'Today · 11:00 AM · Conference room', tone: 'lavender' },
  { title: 'New joiner orientation', meta: 'Tomorrow · 10:30 AM · Studio 02', tone: 'peach' },
  { title: 'Quarterly review', meta: 'Friday · 04:00 PM · Boardroom', tone: 'mint' },
];

const week = [
  { day: 'Mon', date: '23', regular: '08h 42m', extra: '—', active: false },
  { day: 'Tue', date: '24', regular: '09h 00m', extra: '—', active: false },
  { day: 'Wed', date: '25', regular: '08h 36m', extra: '—', active: false },
  { day: 'Thu', date: '26', regular: '09h 00m', extra: '—', active: false },
  { day: 'Fri', date: '27', regular: '07h 12m', extra: '—', active: true },
  { day: 'Sat', date: '28', regular: 'Off day', extra: '—', active: false },
  { day: 'Sun', date: '29', regular: 'Off day', extra: '—', active: false },
];

const calendarDays = [
  '', '', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23', '24', '25', '26', '27', '28', '29', '30', '31', '', '',
];

function App() {
  const [activePage, setActivePage] = useState('Dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [checkedIn, setCheckedIn] = useState(true);
  const [seconds, setSeconds] = useState(7 * 3600 + 12 * 60 + 18);
  const [clock, setClock] = useState(new Date());
  const [query, setQuery] = useState('');
  const [showTeam, setShowTeam] = useState(false);
  const [showMore, setShowMore] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClock(new Date());
      if (checkedIn) setSeconds((current) => current + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [checkedIn]);

  const filteredTeam = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return teamRows;
    return teamRows.filter((row) => `${row.name} ${row.role}`.toLowerCase().includes(normalized));
  }, [query]);

  const formattedClock = clock.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const formattedDate = clock.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const workedToday = formatDuration(seconds);

  const handleNavigation = (label: string) => {
    setActivePage(label);
    setSidebarOpen(false);
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''} ${sidebarOpen ? 'sidebar-mobile-open' : ''}`}>
        <div className="sidebar-topline" />
        <div className="brand-row">
          <div className="brand-mark"><span>S</span><span className="brand-star">A</span><span>RG</span></div>
          {!collapsed && <div className="brand-subtitle">SOFTECH <span>•</span> CRM</div>}
          <button className="icon-button sidebar-toggle" onClick={() => setCollapsed((value) => !value)} aria-label="Toggle sidebar">
            {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </button>
        </div>

        {!collapsed && <div className="workspace-switcher"><div className="workspace-icon"><Zap size={15} /></div><div><span>Workspace</span><strong>Sarg Softech</strong></div><ChevronDown size={15} /></div>}

        <nav className="sidebar-nav" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.label;
            return (
              <div key={item.label}>
                {item.group && (!collapsed && (navItems[navItems.indexOf(item) - 1]?.group !== item.group)) && <div className="nav-group-label">{item.group}</div>}
                <button className={`nav-item ${isActive ? 'nav-item-active' : ''}`} onClick={() => handleNavigation(item.label)} title={collapsed ? item.label : undefined}>
                  <Icon size={18} strokeWidth={isActive ? 2.4 : 1.8} />
                  {!collapsed && <span>{item.label}</span>}
                  {!collapsed && item.label === 'Notifications' && <span className="nav-badge">4</span>}
                </button>
              </div>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          {!collapsed && <div className="sidebar-clock"><Clock3 size={15} /><span>{formattedClock}</span><small>Asia/Kolkata</small></div>}
          <div className={`profile-chip ${collapsed ? 'profile-chip-collapsed' : ''}`}>
            <div className="avatar avatar-violet">KK</div>
            {!collapsed && <div className="profile-copy"><strong>Kalpesh Khairnar</strong><span>Administrator</span></div>}
            {!collapsed && <ChevronDown size={15} />}
          </div>
          {!collapsed && <div className="sidebar-utilities"><button><Settings2 size={15} /> Settings</button><button><LogOut size={15} /> Sign out</button></div>}
        </div>
      </aside>

      {sidebarOpen && <button className="mobile-scrim" onClick={() => setSidebarOpen(false)} aria-label="Close menu" />}

      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu-button" onClick={() => setSidebarOpen(true)} aria-label="Open menu"><Menu size={21} /></button>
          <div className="breadcrumbs"><span>Workspace</span><ChevronRight size={14} /><strong>{activePage}</strong></div>
          <div className="topbar-actions">
            <div className="topbar-date"><CalendarDays size={15} /><span>{formattedDate}</span></div>
            <button className="topbar-icon"><Search size={18} /></button>
            <button className="topbar-icon notification-button"><Bell size={18} /><i /></button>
            <button className="topbar-avatar">KK</button>
          </div>
        </header>

        <div className="page-content">
          {activePage === 'Dashboard' ? (
            <>
              <section className="welcome-row">
                <div><div className="eyebrow"><span className="live-dot" /> Live workspace overview</div><h1>Good morning, Kalpesh.</h1><p>Here’s what’s happening across Sarg Softech today.</p></div>
                <button className="secondary-button"><FileText size={16} /> Export overview</button>
              </section>

              <section className="attendance-hero">
                <div className="attendance-main">
                  <div className="attendance-kicker"><span className="pulse-dot" /> Attendance tracker <span className="live-label">LIVE</span></div>
                  <div className="attendance-time">{workedToday}</div>
                  <div className="attendance-meta">{checkedIn ? 'Started today at 09:24 AM' : 'Your last session ended today at 06:28 PM'}</div>
                  <div className="attendance-actions"><button className={checkedIn ? 'checkout-button' : 'checkin-button'} onClick={() => setCheckedIn((value) => !value)}>{checkedIn ? <><CheckCircle2 size={16} /> Check out</> : <><Zap size={16} /> Check in</>}</button><button className="ghost-light-button" onClick={() => setShowTeam((value) => !value)}><UsersRound size={16} /> {showTeam ? 'Hide team hours' : 'View team hours'}</button></div>
                </div>
                <div className="week-strip">
                  <div className="week-strip-heading"><span>This week</span><strong>41h 30m <small>of 45h</small></strong></div>
                  <div className="progress-track"><span style={{ width: '92%' }} /></div>
                  <div className="week-days">{week.map((day) => <div className={`week-day ${day.active ? 'week-day-active' : ''}`} key={day.day}><span>{day.day}</span><strong>{day.date}</strong><small>{day.regular}</small>{day.extra !== '—' && <em>{day.extra}</em>}</div>)}</div>
                  <div className="attendance-note"><Clock3 size={14} /> Office hours <strong>09:30 AM — 06:30 PM</strong><span>·</span><span>Overtime this week: <strong>02h 18m</strong></span></div>
                </div>
              </section>

              <section className="stat-grid">
                <StatCard icon={UsersRound} label="Total workforce" value="24" trend="8%" detail="vs. last month" tone="blue" />
                <StatCard icon={Activity} label="Present today" value="18" trend="75%" detail="of total workforce" tone="green" />
                <StatCard icon={BriefcaseBusiness} label="Active projects" value="08" trend="2" detail="due this week" tone="orange" />
                <StatCard icon={ShieldCheck} label="Pending approvals" value="06" trend="3" detail="need your review" tone="pink" />
              </section>

              {showTeam && <section className="team-hours-drawer"><div><div className="section-label">Team hours</div><h2>Who is working right now?</h2></div><button onClick={() => setShowTeam(false)} className="close-drawer"><X size={17} /></button><div className="team-mini-list">{teamRows.slice(0, 3).map((member) => <div className="team-mini-item" key={member.name}><div className={`avatar avatar-${member.tone}`}>{member.initials}</div><div><strong>{member.name}</strong><span>{member.role}</span></div><b>{member.regular}</b><span className="status-pill status-working">{member.status}</span></div>)}</div></section>}

              <section className="dashboard-grid">
                <div className="panel team-panel">
                  <PanelHeading icon={UsersRound} title="Today’s team" subtitle="Live attendance across your workspace" action="View attendance" onAction={() => handleNavigation('Attendance')} />
                  <div className="table-toolbar"><div className="table-summary"><strong>18</strong> people checked in today</div><div className="table-search"><Search size={15} /><input aria-label="Search team" placeholder="Search team" value={query} onChange={(event) => setQuery(event.target.value)} /></div></div>
                  <div className="table-wrap"><table><thead><tr><th>Employee</th><th>Status</th><th>Check in</th><th>Regular hours</th><th>Overtime</th><th /></tr></thead><tbody>{filteredTeam.map((row) => <tr key={row.name}><td><div className="employee-cell"><div className={`avatar avatar-${row.tone}`}>{row.initials}</div><div><strong>{row.name}</strong><span>{row.role}</span></div></div></td><td><span className={`status-pill ${row.status === 'Working' ? 'status-working' : row.status === 'On break' ? 'status-break' : 'status-muted'}`}><i />{row.status}</span></td><td>{row.in}</td><td><strong>{row.regular}</strong></td><td className={row.overtime !== '—' ? 'overtime-text' : ''}>{row.overtime}</td><td><button className="row-more"><MoreHorizontal size={17} /></button></td></tr>)}</tbody></table></div>
                </div>

                <div className="panel feed-panel"><PanelHeading icon={Sparkles} title="Daily feed" subtitle="Updates from around the office" action="See all" onAction={() => handleNavigation('Notifications')} /><div className="feed-list">{activities.map((activity) => <div className={`feed-item feed-${activity.tone}`} key={activity.title}><div className="feed-icon"><CalendarDays size={16} /></div><div><strong>{activity.title}</strong><p>{activity.meta}</p></div><button className="row-more"><MoreHorizontal size={16} /></button></div>)}</div><button className="add-update-button" onClick={() => setShowMore((value) => !value)}><Plus size={16} /> {showMore ? 'Update panel opened' : 'Add update'}</button></div>
              </section>

              <section className="bottom-grid">
                <div className="panel performance-panel"><PanelHeading icon={BarChart3} title="Workforce pulse" subtitle="Attendance trend for this week" action="View report" onAction={() => handleNavigation('Performance')} /><div className="chart-area"><div className="chart-y-labels"><span>100%</span><span>75%</span><span>50%</span><span>25%</span><span>0%</span></div><div className="chart"><div className="chart-grid-lines"><i /><i /><i /><i /><i /></div><div className="chart-bars">{[72, 84, 66, 91, 76, 34, 20].map((height, index) => <div className="bar-column" key={week[index].day}><div className="bar-value" style={{ height: `${height}%` }}><span>{height}%</span></div><small>{week[index].day}</small></div>)}</div></div></div><div className="chart-legend"><span><i className="legend-blue" /> Present</span><span><i className="legend-lilac" /> On leave</span><span>Target <strong>90%</strong></span></div></div>
                <div className="panel calendar-panel"><PanelHeading icon={CalendarDays} title="Office calendar" subtitle="March 2026" action="Open calendar" onAction={() => handleNavigation('Attendance')} /><div className="calendar-heading"><button><ChevronLeft size={16} /></button><strong>March 2026</strong><button><ChevronRight size={16} /></button></div><div className="calendar-weekdays">{['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => <span key={day}>{day}</span>)}</div><div className="calendar-grid">{calendarDays.map((day, index) => <span key={`${day}-${index}`} className={`${day === '27' ? 'calendar-today' : ''} ${['8', '18'].includes(day) ? 'calendar-event' : ''}`}>{day}</span>)}</div><div className="calendar-legend"><span><i className="legend-purple" /> Holiday</span><span><i className="legend-blue-dot" /> Birthday</span></div></div>
              </section>
            </>
          ) : <ModuleView activePage={activePage} onBack={() => handleNavigation('Dashboard')} />}
        </div>
      </main>
      <button className="floating-message" onClick={() => handleNavigation('Messages')}><MessageSquare size={17} /><span>Messages</span><b>3</b></button>
    </div>
  );
}

function formatDuration(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
  const minutes = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
  const seconds = (totalSeconds % 60).toString().padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}

function StatCard({ icon: Icon, label, value, trend, detail, tone }: { icon: LucideIcon; label: string; value: string; trend: string; detail: string; tone: string }) {
  return <div className={`stat-card stat-${tone}`}><div className="stat-icon"><Icon size={18} /></div><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small><ArrowUpRight size={13} /> {trend} <em>{detail}</em></small></div></div>;
}

function PanelHeading({ icon: Icon, title, subtitle, action, onAction }: { icon: LucideIcon; title: string; subtitle: string; action: string; onAction: () => void }) {
  return <div className="panel-heading"><div className="panel-heading-title"><div className="panel-heading-icon"><Icon size={17} /></div><div><h2>{title}</h2><p>{subtitle}</p></div></div><button onClick={onAction}>{action}<ChevronRight size={14} /></button></div>;
}

function ModuleView({ activePage, onBack }: { activePage: string; onBack: () => void }) {
  const details: Record<string, { title: string; description: string; icon: LucideIcon; accent: string; cards: Array<[string, string, string]> }> = {
    Notifications: { title: 'Notifications', description: 'Keep track of the updates that need your attention.', icon: Bell, accent: 'blue', cards: [['Leave request awaiting review', 'Neha Kulkarni requested paid leave for 31 March.', '2h ago'], ['Project milestone completed', 'The Smartgram team marked the dashboard milestone complete.', 'Yesterday'], ['New message', 'Rahul Patil sent you a message about the Q2 roadmap.', 'Yesterday']] },
    Messages: { title: 'Messages', description: 'Stay close to your team with focused conversations.', icon: MessageSquare, accent: 'violet', cards: [['General Chat', 'The team is discussing Friday’s sprint review.', '3 unread'], ['Rahul Patil', 'Can we review the project timeline this afternoon?', '10:42 AM'], ['Priya Sharma', 'The onboarding checklist is ready for approval.', 'Yesterday']] },
    Employees: { title: 'Employee profiles', description: 'Manage your people directory and role-based access.', icon: UsersRound, accent: 'green', cards: [['24 active employees', 'Every account has one role and a complete profile.', 'Workforce'], ['5 role groups', 'Admin, HR, Project Manager, Team Leader, Employee.', 'Access'], ['2 pending updates', 'Review recent profile and department changes.', 'Action needed']] },
    Attendance: { title: 'Attendance overview', description: 'Review regular hours, overtime, and weekly targets.', icon: Clock3, accent: 'orange', cards: [['41h 30m', 'Regular hours recorded this week.', 'of 45h target'], ['02h 18m', 'Overtime kept separate from regular progress.', 'This week'], ['18 present', 'Current workforce attendance status.', 'Today']] },
    'Leave Management': { title: 'Leave management', description: 'Review requests, balances, and approval history.', icon: CalendarDays, accent: 'pink', cards: [['24 days', 'Annual leave policy across paid and sick leave.', 'Policy'], ['06 pending', 'Requests waiting for approval.', 'Review'], ['18 days', 'Leave remaining across the workspace.', 'Current balance']] },
    'Projects & Tasks': { title: 'Projects & tasks', description: 'See delivery progress and the work moving forward.', icon: BriefcaseBusiness, accent: 'blue', cards: [['08 active projects', 'Projects currently in delivery.', 'Portfolio'], ['42 open tasks', 'Prioritized work across all teams.', 'Workload'], ['76% on track', 'Current delivery confidence.', 'This quarter']] },
    Performance: { title: 'Performance management', description: 'Recognize progress and keep development conversations visible.', icon: BarChart3, accent: 'violet', cards: [['4.2 / 5', 'Average performance score this quarter.', 'Average'], ['12 reviews', 'Ratings recorded this month.', 'Completed'], ['08 top performers', 'Team members leading their goals.', 'Recognition']] },
    Accounts: { title: 'Project accounts', description: 'A clear view of project value, advances, expense, and profit.', icon: CircleDollarSign, accent: 'green', cards: [['₹1.84Cr', 'Total project value in the portfolio.', 'Total'], ['₹62.4L', 'Advance received across active work.', 'Received'], ['₹28.7L', 'Estimated profit after expenses.', 'Projected']] },
  };
  const detail = details[activePage] ?? details.Dashboard;
  const Icon = detail.icon;
  return <section className="module-view"><button className="back-link" onClick={onBack}><ChevronLeft size={16} /> Back to dashboard</button><div className={`module-hero module-${detail.accent}`}><div className="module-icon"><Icon size={22} /></div><div><div className="eyebrow">Sarg Softech workspace</div><h1>{detail.title}</h1><p>{detail.description}</p></div><button className="module-action"><Plus size={16} /> Create new</button></div><div className="module-cards">{detail.cards.map(([value, label, meta]) => <div className={`module-card module-card-${detail.accent}`} key={value}><span>{meta}</span><strong>{value}</strong><p>{label}</p><ArrowUpRight size={17} /></div>)}</div><div className="panel module-table"><PanelHeading icon={Icon} title="Recent activity" subtitle={`The latest ${activePage.toLowerCase()} updates`} action="View all" onAction={() => undefined} /><div className="module-list">{detail.cards.map(([value, label, meta], index) => <div key={label} className="module-list-row"><div className={`module-list-number module-number-${detail.accent}`}>0{index + 1}</div><div><strong>{label}</strong><span>{value} · {meta}</span></div><span className="list-status">{index === 0 ? 'Needs attention' : 'On track'}</span><MoreHorizontal size={17} /></div>)}</div></div></section>;
}

export default App;

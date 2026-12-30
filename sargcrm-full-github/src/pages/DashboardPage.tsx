import { useCallback, useEffect, useState, type ComponentType } from 'react';
import { CalendarDays, CheckCircle2, Clock, UsersRound } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../auth/AuthContext';
import { StatusState } from '../components/StatusState';
import type { AttendanceDay } from '../types';

function duration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const h = String(Math.floor(safe / 3600)).padStart(2, '0');
  const m = String(Math.floor((safe % 3600) / 60)).padStart(2, '0');
  const s = String(safe % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

interface SessionRow {
  id: string;
  started_at: string;
  ended_at: string | null;
  regular_seconds: number;
}

interface WorkforceRow {
  id: string;
  display_name: string;
  role: string;
}

function daysFromSessions(rows: SessionRow[]): AttendanceDay[] {
  const byDate = new Map<string, number>();
  for (const row of rows) {
    const date = row.started_at.slice(0, 10);
    const seconds = row.regular_seconds
      ?? (row.ended_at ? Math.floor((new Date(row.ended_at).getTime() - new Date(row.started_at).getTime()) / 1000) : 0);
    byDate.set(date, (byDate.get(date) ?? 0) + seconds);
  }
  return [...byDate.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-7)
    .map(([date, seconds]) => ({ date, status: seconds > 0 ? 'worked' : 'off', regularSeconds: seconds, overtimeSeconds: 0 }));
}

function StatCard({ label, value, icon: Icon, accent }: { label: string; value: string | number; icon: ComponentType<{ size?: number | string }>; accent: string }) {
  return (
    <div className={`stat-card stat-${accent}`}>
      <div className="stat-icon"><Icon size={18} /></div>
      <div>
        <span className="stat-label">{label}</span>
        <strong className="stat-value">{value}</strong>
      </div>
    </div>
  );
}

export function DashboardPage() {
  const { user, token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [team, setTeam] = useState<WorkforceRow[]>([]);
  const [openSession, setOpenSession] = useState<SessionRow | null>(null);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const [sessionsResult, teamResult] = await Promise.all([
        supabase
          .from('attendance_sessions')
          .select('id, started_at, ended_at, regular_seconds')
          .order('started_at', { ascending: false })
          .limit(60),
        supabase.from('profiles').select('id, display_name, role').limit(200),
      ]);
      if (sessionsResult.error) throw sessionsResult.error;
      if (teamResult.error) throw teamResult.error;
      const rows = sessionsResult.data ?? [];
      setSessions(rows);
      setTeam(teamResult.data ?? []);
      setOpenSession(rows.find((row) => row.ended_at === null) ?? null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Cannot connect to Supabase');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void load();
  }, [load]);

  const toggleAttendance = async () => {
    if (!token || !user) return;
    setError('');
    if (openSession) {
      const seconds = Math.max(1, Math.floor((Date.now() - new Date(openSession.started_at).getTime()) / 1000));
      const { error: updateError } = await supabase
        .from('attendance_sessions')
        .update({ ended_at: new Date().toISOString(), regular_seconds: seconds })
        .eq('id', openSession.id);
      if (updateError) setError(updateError.message);
    } else {
      const { error: insertError } = await supabase
        .from('attendance_sessions')
        .insert({ started_at: new Date().toISOString() });
      if (insertError) setError(insertError.message);
    }
    await load();
  };

  if (loading) return <StatusState loading />;
  if (error && sessions.length === 0) return <StatusState message={`${error}. Start Supabase to load live records. No sample records are shown in this preview.`} onRetry={() => void load()} />;

  const week = daysFromSessions(sessions);
  const secondsToday = week[week.length - 1]?.regularSeconds ?? 0;
  const secondsWeek = week.reduce((total, day) => total + day.regularSeconds, 0);
  const weekTarget = 45 * 3600;
  const weekPercent = weekTarget > 0 ? Math.min(100, Math.round((secondsWeek / weekTarget) * 100)) : 0;
  const presentCount = openSession ? 1 : 0;

  return (
    <div className="page-stack">
      {error && <div className="form-error">{error}</div>}
      <div className="welcome-row">
        <div>
          <p className="eyebrow">Live workspace overview</p>
          <h1>Welcome, {user?.displayName ?? 'there'}.</h1>
          <p className="muted">All figures load live from your Supabase database — nothing on this page is sample data.</p>
        </div>
        <button type="button" className="button button-success" onClick={() => void toggleAttendance()}>
          {openSession ? 'Check out' : 'Check in'}
        </button>
      </div>

      <section className="attendance-hero">
        <div className="attendance-live">
          <p className="hero-eyebrow">Attendance tracker · LIVE</p>
          <strong>{duration(secondsToday)}</strong>
          <p>{openSession ? `Open session · started ${new Date(openSession.started_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}` : 'No open session today'}</p>
          <button type="button" className="button button-success" onClick={() => void toggleAttendance()}>
            {openSession ? 'Check out' : 'Check in'}
          </button>
        </div>
        <div className="attendance-week">
          <div className="week-days">
            {week.length === 0 && <span><b>–</b><small>no data</small></span>}
            {week.map((day) => (
              <span key={day.date}>
                <b>{new Date(day.date).getDate()}</b>
                <small>{day.status}</small>
              </span>
            ))}
          </div>
          <div className="progress-track"><i style={{ width: `${weekPercent}%` }} /></div>
          <div className="attendance-meta">
            <span>{Math.round(secondsWeek / 3600)}h of 45h this week</span>
            <span>{weekPercent}% of weekly target</span>
          </div>
        </div>
      </section>

      <div className="stat-grid">
        <StatCard label="Team members" value={team.length} icon={UsersRound} accent="blue" />
        <StatCard label="Present now" value={presentCount} icon={CheckCircle2} accent="green" />
        <StatCard label="Open sessions" value={openSession ? 1 : 0} icon={Clock} accent="orange" />
        <StatCard label="Your weekly total" value={`${Math.round(secondsWeek / 3600)}h`} icon={CalendarDays} accent="pink" />
      </div>

      <div className="dashboard-grid">
        <section className="panel">
          <h2>Team directory</h2>
          {team.length === 0 ? (
            <p className="muted">No team records yet. New sign-ups appear here automatically.</p>
          ) : (
            <ul className="feed-list">
              {team.slice(0, 8).map((member) => (
                <li key={member.id}>
                  <strong>{member.display_name || 'Unnamed member'}</strong>
                  <span>{member.role.replace('_', ' ')}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="panel">
          <h2>Recent attendance</h2>
          {sessions.length === 0 ? (
            <p className="muted">No attendance history yet. Check in to create your first record.</p>
          ) : (
            <ul className="feed-list">
              {sessions.slice(0, 6).map((row) => (
                <li key={row.id}>
                  <strong>{new Date(row.started_at).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</strong>
                  <span>{row.ended_at ? `${Math.round((row.regular_seconds ?? 0) / 60)} minutes` : 'Open session'}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

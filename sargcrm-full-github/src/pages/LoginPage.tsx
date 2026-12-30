import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export function LoginPage() {
  const navigate = useNavigate();
  const { signIn, loading, error, clearError } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearError();
    try { await signIn(username, password); navigate('/'); } catch { /* The visible error is rendered by the form. */ }
  };

  return <div className="auth-layout"><section className="auth-visual"><div className="auth-visual-top"><img src="/brand/sarg-logo.png" alt="Sarg Softech" /><span><ShieldCheck size={14} /> Secure workspace</span></div><div className="auth-visual-copy"><p className="auth-kicker">SARG SOFTECH CRM</p><h1>Everything your teams need to move work forward.</h1><p>Attendance, people, projects, communication, and decisions in one calm workspace.</p><div className="auth-metrics"><div><strong>One workspace</strong><span>for every team</span></div><div><strong>Clear ownership</strong><span>for every action</span></div></div></div><div className="auth-visual-footer">Built for focused teams <span>•</span> Asia/Kolkata</div></section><section className="auth-panel"><div className="auth-form-wrap"><div className="auth-mobile-brand"><img src="/brand/sarg-logo.png" alt="Sarg Softech" /></div><div className="auth-heading"><span className="auth-icon"><LockKeyhole size={18} /></span><p>Welcome back</p><h2>Sign in to your workspace</h2><span>Use your Sarg CRM account to continue.</span></div><form onSubmit={handleSubmit} className="auth-form"><label>Username or email<div className="input-with-icon"><Mail size={17} /><input autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} required placeholder="you@company.com" /></div></label><label>Password<div className="input-with-icon"><LockKeyhole size={17} /><input autoComplete="current-password" type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} required placeholder="Enter your password" /><button type="button" className="field-icon-button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>{error && <div className="form-error" role="alert">{error}</div>}<button className="button button-primary auth-submit" disabled={loading}>{loading ? 'Connecting…' : <>Sign in <ArrowRight size={16} /></>}</button></form><div className="auth-help"><span>First-time setup?</span><Link to="/setup">Create the first Admin</Link></div><div className="auth-security"><ShieldCheck size={15} /><span>Sessions are protected with short-lived access and rotating refresh tokens.</span></div></div></section></div>;
}

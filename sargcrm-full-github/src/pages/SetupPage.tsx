import { ArrowLeft, ArrowRight, KeyRound, ShieldCheck } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../auth/AuthContext';

export function SetupPage() {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [form, setForm] = useState({ setupToken: '', employeeId: '', displayName: '', username: '', email: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const update = (field: keyof typeof form, value: string) => setForm((current) => ({ ...current, [field]: value }));
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setLoading(true); setError(null);
    try { const response = await api.setup(form); await signIn(response.user.username, form.password); navigate('/'); } catch (cause) { setError(cause instanceof Error && cause.message.includes('Failed to fetch') ? 'Cannot connect to server' : cause instanceof Error ? cause.message : 'Setup could not be completed'); } finally { setLoading(false); }
  };
  return <div className="auth-layout auth-layout-setup"><section className="auth-visual"><div className="auth-visual-top"><img src="/brand/sarg-logo.png" alt="Sarg Softech" /><span><ShieldCheck size={14} /> One-time setup</span></div><div className="auth-visual-copy"><p className="auth-kicker">SARG SOFTECH CRM</p><h1>Start with one protected Admin account.</h1><p>The setup link is available only before the first Admin is created.</p></div><div className="auth-visual-footer">Your access rules begin here</div></section><section className="auth-panel"><div className="auth-form-wrap setup-form-wrap"><Link className="back-link" to="/login"><ArrowLeft size={16} /> Back to sign in</Link><div className="auth-heading"><span className="auth-icon"><KeyRound size={18} /></span><p>Initial setup</p><h2>Create your Admin</h2><span>Use the one-time setup token provided by the owner.</span></div><form onSubmit={submit} className="auth-form setup-grid"><label className="setup-wide">Setup token<input value={form.setupToken} onChange={(event) => update('setupToken', event.target.value)} required /></label><label>Employee ID<input value={form.employeeId} onChange={(event) => update('employeeId', event.target.value)} required /></label><label>Display name<input value={form.displayName} onChange={(event) => update('displayName', event.target.value)} required /></label><label>Username<input value={form.username} onChange={(event) => update('username', event.target.value)} required /></label><label>Email<input type="email" value={form.email} onChange={(event) => update('email', event.target.value)} required /></label><label className="setup-wide">Password<input type="password" minLength={12} value={form.password} onChange={(event) => update('password', event.target.value)} required /></label>{error && <div className="form-error setup-wide">{error}</div>}<button className="button button-primary auth-submit setup-wide" disabled={loading}>{loading ? 'Creating account…' : <>Create Admin <ArrowRight size={16} /></>}</button></form></div></section></div>;
}

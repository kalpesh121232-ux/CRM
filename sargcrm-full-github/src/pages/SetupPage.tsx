import { ArrowRight } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export function SetupPage() {
  const { signUp, loading, error } = useAuth();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLocalError('');
    if (password.length < 12) {
      setLocalError('Password must be at least 12 characters.');
      return;
    }
    try {
      await signUp(email, password, displayName);
      navigate('/', { replace: true });
    } catch {
      // error message is surfaced by the auth context
    }
  };

  return (
    <div className="auth-layout auth-layout-setup">
      <section className="auth-visual">
        <img src="/brand/sarg-logo.png" alt="Sarg Softech" />
        <div>
          <small className="auth-kicker">CREATE ACCOUNT</small>
          <h1>Join the workspace.</h1>
          <p>Create your account to reach the CRM. The very first account becomes the administrator; later accounts start as employees.</p>
        </div>
        <span className="auth-note">Asia/Kolkata · Secure workspace</span>
      </section>
      <section className="auth-form-wrap">
        <div className="auth-card">
          <p className="eyebrow">Sign up</p>
          <h2>Create your account</h2>
          <p className="auth-subtitle">The first account is created as ADMIN, all later accounts as EMPLOYEE.</p>
          <form className="auth-form" onSubmit={handleSubmit}>
            <label>
              Full name
              <input value={displayName} onChange={(event) => setDisplayName(event.target.value)} required />
            </label>
            <label>
              Email
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </label>
            <label>
              Password (minimum 12 characters)
              <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={12} required />
            </label>
            {(localError || error) && <div className="form-error">{localError || error}</div>}
            <button type="submit" className="button button-primary" disabled={loading}>
              {loading ? 'Creating…' : <>Create account <ArrowRight size={15} /></>}
            </button>
          </form>
          <p className="auth-help"><Link to="/login">Back to sign in</Link></p>
        </div>
      </section>
    </div>
  );
}

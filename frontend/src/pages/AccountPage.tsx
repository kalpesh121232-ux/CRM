import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import type { UserProfile } from '../types';

function Detail({ label, value }: { label: string; value: string }) {
  return <div className="profile-detail"><span>{label}</span><strong>{value || '—'}</strong></div>;
}

export function AccountPage({ mode }: { mode: 'profile' | 'password' }) {
  const { user, changePassword } = useAuth();
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (newPassword !== confirmation) {
      setError('The new passwords do not match.');
      return;
    }
    setSaving(true);
    try {
      await changePassword(currentPassword, newPassword);
      navigate('/login', { replace: true, state: { message: 'Password changed. Sign in with your new password.' } });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to change password');
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;
  return mode === 'profile' ? <Profile user={user} /> : (
    <div className="page-stack">
      <div><p className="eyebrow">Account security</p><h1>Change password</h1></div>
      <section className="panel account-panel">
        <form className="auth-form" onSubmit={(event) => void submit(event)}>
          <label>Current password<input type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required /></label>
          <label>New password (minimum 12 characters)<input type="password" autoComplete="new-password" minLength={12} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required /></label>
          <label>Confirm new password<input type="password" autoComplete="new-password" minLength={12} value={confirmation} onChange={(event) => setConfirmation(event.target.value)} required /></label>
          {error && <div className="form-error" role="alert">{error}</div>}
          <button type="submit" className="button button-primary" disabled={saving}>{saving ? 'Changing…' : 'Change password'}</button>
        </form>
      </section>
    </div>
  );
}

function Profile({ user }: { user: UserProfile }) {
  return (
    <div className="page-stack">
      <div><p className="eyebrow">Your account</p><h1>Profile</h1></div>
      <section className="panel profile-panel">
        <div className="profile-heading"><span className="avatar">{user.displayName.slice(0, 2).toUpperCase()}</span><div><h2>{user.displayName}</h2><p>{user.role.replace(/_/g, ' ')}</p></div></div>
        <div className="profile-details">
          <Detail label="Employee ID" value={user.employeeId} />
          <Detail label="Username" value={user.username} />
          <Detail label="Email" value={user.email} />
          <Detail label="Department" value={user.department ?? ''} />
          <Detail label="Designation" value={user.designation ?? ''} />
          <Detail label="Account status" value={user.active ? 'Active' : 'Inactive'} />
        </div>
        {user.forcePasswordChange && <p className="form-error">An administrator issued a temporary password. Change it before continuing.</p>}
      </section>
    </div>
  );
}

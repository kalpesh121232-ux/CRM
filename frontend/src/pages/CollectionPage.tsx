import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { StatusState } from '../components/StatusState';
import type { CollectionLink, CollectionSubmission, CreatedCollectionLink, PublicCollectionForm } from '../types';

export function CollectionPage() {
  const { token } = useAuth();
  const [links, setLinks] = useState<CollectionLink[]>([]);
  const [submissions, setSubmissions] = useState<CollectionSubmission[]>([]);
  const [newLink, setNewLink] = useState<CreatedCollectionLink | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!token) return;
    const [availableLinks, received] = await Promise.all([
      api.collectionLinks(token), api.collectionSubmissions(token),
    ]);
    setLinks(availableLinks);
    setSubmissions(received);
  }, [token]);

  useEffect(() => {
    load().catch((cause: unknown) => setError(message(cause, 'Collection records could not be loaded')))
      .finally(() => setLoading(false));
  }, [load]);

  async function createLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      const created = await api.createCollectionLink(token, {
        title: String(form.get('title')),
        category: String(form.get('category')) as CollectionLink['category'],
        expiresInHours: Number(form.get('expiresInHours')),
      });
      setNewLink(created);
      formElement.reset();
      await load();
    } catch (cause) {
      setError(message(cause, 'Collection link could not be created'));
    }
  }

  async function download(fileId: string, filename: string) {
    if (!token) return;
    try {
      const blob = await api.collectionFile(token, fileId);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = filename;
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (cause) {
      setError(message(cause, 'Collection photo could not be downloaded'));
    }
  }

  async function revokeLink(link: CollectionLink) {
    if (!token || !window.confirm(`Revoke the unused link "${link.title}"?`)) return;
    try {
      await api.revokeCollectionLink(token, link.id);
      await load();
    } catch (cause) {
      setError(message(cause, 'Collection link could not be revoked'));
    }
  }

  if (loading) return <StatusState loading />;
  const submissionUrl = newLink
    ? `${window.location.origin}/collection/submit/${encodeURIComponent(newLink.token)}`
    : '';
  return <div className="page-stack">
    <header className="welcome-row"><div><p className="eyebrow">Public intake</p><h1>Executive collection</h1>
      <p className="muted">Issue one-time links and review submitted business data.</p></div></header>
    {error && <p className="form-error" role="alert">{error}</p>}
    <form className="panel auth-form" onSubmit={(event) => void createLink(event)}>
      <h2>Create one-time intake link</h2>
      <label>Link title<input name="title" required maxLength={180} placeholder="Business inquiry" /></label>
      <label>Category<select name="category" defaultValue="BUSINESS">
        <option value="BUSINESS">Business</option><option value="GP">GP</option><option value="OTHER">Other</option>
      </select></label>
      <label>Expires in hours<input name="expiresInHours" type="number" min="1" max="720" defaultValue="72" required /></label>
      <button className="button button-primary" type="submit">Generate secure link</button>
    </form>
    {newLink && <section className="panel">
      <h2>Copy this link now</h2>
      <p>This secret is shown only once. The link expires {new Date(newLink.expiresAt).toLocaleString()} and accepts one submission.</p>
      <a href={submissionUrl}>{submissionUrl}</a>
    </section>}
    <section className="panel"><h2>Issued links</h2>
      {links.length === 0 ? <p className="muted">No collection links have been issued.</p> : <div className="table-scroll"><table className="data-table">
        <thead><tr><th>Title</th><th>Category</th><th>Created</th><th>Expires</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>{links.map((link) => <tr key={link.id}><td>{link.title}</td><td>{link.category}</td>
          <td>{new Date(link.createdAt).toLocaleString()}</td><td>{new Date(link.expiresAt).toLocaleString()}</td>
          <td>{link.usedAt ? `Used ${new Date(link.usedAt).toLocaleString()}`
            : link.revokedAt ? `Revoked ${new Date(link.revokedAt).toLocaleString()}`
              : new Date(link.expiresAt) <= new Date() ? 'Expired' : 'Unused'}</td>
          <td>{!link.usedAt && !link.revokedAt && new Date(link.expiresAt) > new Date()
            && <button className="button button-secondary" type="button" onClick={() => void revokeLink(link)}>Revoke</button>}</td>
        </tr>)}</tbody>
      </table></div>}
    </section>
    <section className="panel"><h2>Received submissions</h2>
      {submissions.length === 0 ? <p className="muted">No submissions have been received.</p>
        : submissions.map((submission) => <article className="user-row" key={submission.id}>
          <div><strong>{submission.customerName} · {submission.company || submission.linkTitle}</strong>
            <p>{submission.linkTitle} · {submission.category} · {new Date(submission.submittedAt).toLocaleString()}</p>
            <p>{submission.email} · {submission.phone} · {submission.place}</p>
            <p>{submission.details}</p>
            <small>{submission.purpose} · Budget: {submission.budget || '—'} · Timeline: {submission.timeline || '—'}</small>
          </div>
          {submission.file && <button className="button button-secondary" type="button"
            onClick={() => void download(submission.file!.id, submission.file!.originalFilename)}>
            Download {submission.file.originalFilename}
          </button>}
        </article>)}
    </section>
  </div>;
}

export function PublicCollectionPage() {
  const { token = '' } = useParams();
  const [form, setForm] = useState<PublicCollectionForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.publicCollectionForm(token)
      .then(setForm)
      .catch((cause: unknown) => setError(message(cause, 'This collection link is unavailable')))
      .finally(() => setLoading(false));
  }, [token]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const values = new FormData(formElement);
    const photo = formElement.querySelector<HTMLInputElement>('input[name="photo"]')?.files?.[0];
    setSubmitting(true);
    try {
      await api.submitCollection(token, {
        customerName: String(values.get('customerName')),
        email: String(values.get('email') ?? ''),
        phone: String(values.get('phone') ?? ''),
        place: String(values.get('place') ?? ''),
        company: String(values.get('company') ?? ''),
        purpose: String(values.get('purpose') ?? ''),
        budget: String(values.get('budget') ?? ''),
        timeline: String(values.get('timeline') ?? ''),
        details: String(values.get('details')),
      }, photo);
      setSubmitted(true);
    } catch (cause) {
      setError(message(cause, 'Your information could not be submitted'));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <StatusState loading />;
  if (error && !form) return <StatusState message={error} />;
  if (submitted) return <main className="auth-page"><section className="auth-card"><h1>Submission received</h1>
    <p>Thank you. Your information has been securely received.</p></section></main>;
  return <main className="auth-page"><section className="auth-card public-collection-form">
    <p className="eyebrow">{form?.category} collection</p><h1>{form?.title}</h1>
    <p className="muted">This one-time link expires {form && new Date(form.expiresAt).toLocaleString()}.</p>
    {error && <p className="form-error" role="alert">{error}</p>}
    <form className="auth-form" onSubmit={(event) => void submit(event)}>
      <label>Contact name<input name="customerName" required maxLength={180} /></label>
      <label>Email<input type="email" name="email" maxLength={254} /></label>
      <label>Phone<input name="phone" maxLength={40} /></label>
      <label>Location<input name="place" maxLength={180} /></label>
      <label>Company<input name="company" maxLength={180} /></label>
      <label>Purpose<input name="purpose" maxLength={180} /></label>
      <label>Budget<input name="budget" maxLength={100} /></label>
      <label>Timeline<input name="timeline" maxLength={100} /></label>
      <label>Details<textarea name="details" required maxLength={3000} rows={4} /></label>
      <label>Photo (optional)<input type="file" name="photo" accept="image/png,image/jpeg" /></label>
      <button type="submit" className="button button-primary" disabled={submitting}>{submitting ? 'Submitting…' : 'Submit information'}</button>
    </form>
  </section></main>;
}

function message(cause: unknown, fallback: string): string {
  return cause instanceof Error ? cause.message : fallback;
}

import { AlertTriangle, LoaderCircle, ServerCrash } from 'lucide-react';

interface StatusProps {
  title?: string;
  message?: string;
  loading?: boolean;
  onRetry?: () => void;
}

export function StatusState({ title, message, loading = false, onRetry }: StatusProps) {
  return (
    <div className="status-state" role={loading ? 'status' : 'alert'}>
      <div className={`status-icon${loading ? ' status-icon-loading' : ''}`}>
        {loading ? <LoaderCircle size={22} /> : <ServerCrash size={22} />}
      </div>
      <h2>{title ?? (loading ? 'Loading your workspace' : 'Cannot connect to server')}</h2>
      <p>
        {message ??
          (loading
            ? 'Fetching live records from the CRM server. Sample records are never shown in this workspace.'
            : 'The preview does not contain sample records. Start the CRM server to load live data, then try again.')}
      </p>
      {!loading && onRetry && (
        <button type="button" className="button button-primary" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <div className="empty-state">
      <AlertTriangle size={20} />
      <div>
        <strong>{title}</strong>
        <p>{message}</p>
      </div>
    </div>
  );
}

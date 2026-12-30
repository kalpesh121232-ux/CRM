import { AlertTriangle, LoaderCircle, RefreshCw, ServerCrash } from 'lucide-react';

type StatusStateProps = {
  title: string;
  message: string;
  loading?: boolean;
  onRetry?: () => void;
};

export function StatusState({ title, message, loading = false, onRetry }: StatusStateProps) {
  return (
    <div className="status-state" role={loading ? 'status' : 'alert'}>
      <div className={`status-state-icon ${loading ? 'status-state-loading' : 'status-state-error'}`}>
        {loading ? <LoaderCircle size={22} /> : <ServerCrash size={22} />}
      </div>
      <h2>{title}</h2>
      <p>{message}</p>
      {!loading && onRetry && <button className="button button-primary" onClick={onRetry}><RefreshCw size={16} /> Try again</button>}
    </div>
  );
}

export function EmptyState({ title, message }: { title: string; message: string }) {
  return <div className="empty-state"><div className="empty-state-icon"><AlertTriangle size={20} /></div><h2>{title}</h2><p>{message}</p></div>;
}

import { AlertCircle } from 'lucide-react';

export function ErrorAlert({ title = 'Request Error', message, onRetry }) {
  if (!message) return null;

  return (
    <div className="ff-alert ff-alert-error" role="alert">
      <AlertCircle size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
      <div style={{ flex: 1 }}>
        <strong style={{ display: 'block', marginBottom: '0.2rem' }}>{title}</strong>
        <span>{message}</span>
        {onRetry && (
          <div style={{ marginTop: '0.65rem' }}>
            <button type="button" className="ff-btn ff-btn-outline" onClick={onRetry}>
              Retry
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

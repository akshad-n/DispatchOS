import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';
import { LoadingSpinner } from './LoadingSpinner';

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  isDanger = false,
  loading = false,
}) {
  return (
    <Modal isOpen={isOpen} onClose={() => !loading && onClose()} title={title}>
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div
          style={{
            width: '42px',
            height: '42px',
            borderRadius: '50%',
            backgroundColor: isDanger ? '#fee2e2' : '#fef3c7',
            color: isDanger ? '#dc2626' : '#d97706',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <AlertTriangle size={20} />
        </div>
        <div style={{ fontSize: '0.925rem', color: 'var(--ff-slate-700)', lineHeight: 1.5, marginTop: '2px' }}>
          {message}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
        <button
          type="button"
          disabled={loading}
          onClick={onClose}
          className="ff-btn ff-btn-secondary"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={onConfirm}
          className={`ff-btn ${isDanger ? 'ff-btn-danger' : 'ff-btn-primary'}`}
          style={isDanger ? { backgroundColor: '#dc2626', color: '#fff', border: 'none' } : {}}
        >
          {loading ? <LoadingSpinner label="" /> : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

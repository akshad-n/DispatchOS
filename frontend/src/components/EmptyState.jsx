import { Inbox } from 'lucide-react';

export function EmptyState(props) {
  const IconComponent = props.icon || Inbox;
  const title = props.title || 'No records found';
  const description = props.description || 'There is currently no data to display in this view.';
  const { actionLabel, onAction } = props;

  return (
    <div
      className="ff-card"
      style={{
        textAlign: 'center',
        padding: '3.5rem 1.5rem',
        margin: '1.5rem 0',
      }}
    >
      <div
        style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          backgroundColor: 'rgba(14, 165, 233, 0.1)',
          color: 'var(--ff-primary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1.25rem auto',
        }}
      >
        <IconComponent size={28} />
      </div>
      <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.2rem', fontWeight: 700, color: 'var(--ff-slate-900)' }}>
        {title}
      </h3>
      <p style={{ margin: '0 auto 1.5rem auto', maxWidth: '420px', color: 'var(--ff-slate-500)', fontSize: '0.9rem' }}>
        {description}
      </p>
      {actionLabel && onAction && (
        <button type="button" onClick={onAction} className="ff-btn ff-btn-primary">
          {actionLabel}
        </button>
      )}
    </div>
  );
}

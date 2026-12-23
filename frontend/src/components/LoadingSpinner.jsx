export function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="ff-spinner-wrap" role="status" aria-live="polite">
      <span className="ff-spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

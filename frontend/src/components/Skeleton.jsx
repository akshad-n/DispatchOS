export function Skeleton({ width = '100%', height = '16px', borderRadius = '6px', style = {} }) {
  return (
    <div
      style={{
        width,
        height,
        borderRadius,
        backgroundColor: '#e2e8f0',
        backgroundImage: 'linear-gradient(90deg, #e2e8f0 0px, #f1f5f9 50%, #e2e8f0 100%)',
        backgroundSize: '200px 100%',
        animation: 'ffShimmer 1.5s infinite linear',
        ...style,
      }}
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="ff-card" style={{ padding: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
        <Skeleton width="45%" height="14px" />
        <Skeleton width="32px" height="32px" borderRadius="8px" />
      </div>
      <Skeleton width="60%" height="28px" style={{ marginBottom: '0.5rem' }} />
      <Skeleton width="80%" height="12px" />
    </div>
  );
}

export function SkeletonTable({ rows = 5, cols = 4 }) {
  return (
    <div className="ff-card" style={{ padding: '1.25rem' }}>
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
        <Skeleton width="200px" height="36px" borderRadius="8px" />
        <Skeleton width="120px" height="36px" borderRadius="8px" />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            {Array.from({ length: cols }).map((_, c) => (
              <Skeleton key={c} width={`${100 / cols}%`} height="20px" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

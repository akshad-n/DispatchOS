import { RefreshCw, Server } from 'lucide-react';
import { useSystemHealth } from '../hooks/useSystemHealth';
import { API_BASE_URL } from '../services/apiClient';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorAlert } from '../components/ErrorAlert';
import { formatTimestamp } from '../utils/formatters';

export function SystemStatusPage() {
  const { health, loading, error, refreshHealth } = useSystemHealth();
  const data = health?.data;

  return (
    <section className="ff-section">
      <div className="ff-container">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            marginBottom: '1.75rem',
          }}
        >
          <div className="ff-section-header" style={{ marginBottom: 0 }}>
            <h2>System Health &amp; API Integration</h2>
            <p>
              Verifies communication between React (Axios) and Spring Boot (
              <code>{API_BASE_URL}/health</code>).
            </p>
          </div>
          <button
            type="button"
            className="ff-btn ff-btn-primary"
            onClick={refreshHealth}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Run Health Check
          </button>
        </div>

        <div className="ff-card">
          {loading ? (
            <LoadingSpinner label="Contacting /api/health endpoint..." />
          ) : error ? (
            <ErrorAlert
              title="Health Check Failed"
              message={error.message}
              onRetry={refreshHealth}
            />
          ) : (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
                <Server size={20} color="#1d4ed8" />
                <h3 style={{ margin: 0 }}>{health?.message || 'Backend Response'}</h3>
              </div>
              <pre
                style={{
                  backgroundColor: '#0f172a',
                  color: '#e2e8f0',
                  padding: '1rem',
                  borderRadius: '10px',
                  overflowX: 'auto',
                  fontSize: '0.88rem',
                }}
              >
                {JSON.stringify(health, null, 2)}
              </pre>
              <p style={{ marginTop: '0.75rem', marginBottom: 0, color: '#64748b', fontSize: '0.88rem' }}>
                Verified at {formatTimestamp(data?.timestamp)}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

import { Link } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  CheckCircle2,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Truck,
  Wrench,
} from 'lucide-react';
import { useSystemHealth } from '../hooks/useSystemHealth';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorAlert } from '../components/ErrorAlert';
import { formatTimestamp } from '../utils/formatters';

const MODULES = [
  {
    icon: Truck,
    title: 'Fleet & Driver Operations',
    description:
      'Centralized vehicle registry, driver licensing compliance, availability tracking, and conflict-free dispatch.',
  },
  {
    icon: MapPin,
    title: 'End-to-End Shipment Tracking',
    description:
      'Unique tracking numbers, milestone history from booking to delivery, and customer self-service lookups.',
  },
  {
    icon: Wrench,
    title: 'Maintenance & Expenses',
    description:
      'Preventive maintenance logs, service schedules, fuel and toll expense tracking, and cost control.',
  },
  {
    icon: BarChart3,
    title: 'Billing & Executive Analytics',
    description:
      'Automated invoice generation, payment records, fleet utilization KPIs, and revenue reporting.',
  },
];

export function LandingPage() {
  const { health, loading, error, refreshHealth } = useSystemHealth();
  const healthData = health?.data;
  const isDbConnected = healthData?.databaseStatus === 'CONNECTED';

  return (
    <>
      <section className="ff-hero">
        <div className="ff-container ff-hero-grid">
          <div>
            <span className="ff-badge">
              <ShieldCheck size={15} />
              Enterprise Logistics Platform &bull; Phase 1
            </span>
            <h1>Unified Fleet, Dispatch &amp; Shipment Control</h1>
            <p>
              FleetFlow streamlines daily logistics operations across administrators, dispatch
              managers, drivers, and customers with real-time operational visibility.
            </p>
            <div className="ff-hero-actions">
              <Link to="/status" className="ff-btn ff-btn-primary">
                <Activity size={18} />
                Inspect System Diagnostics
              </Link>
              <Link to="/track" className="ff-btn ff-btn-secondary">
                <MapPin size={18} />
                Track a Shipment
              </Link>
            </div>
          </div>

          <div className="ff-status-card">
            <div className="ff-status-header">
              <h2>Live Platform Connectivity</h2>
              <button
                type="button"
                className="ff-btn ff-btn-secondary"
                style={{ padding: '0.4rem 0.75rem', fontSize: '0.82rem' }}
                onClick={refreshHealth}
                disabled={loading}
              >
                <RefreshCw size={14} />
                Refresh
              </button>
            </div>

            {loading ? (
              <LoadingSpinner label="Checking Spring Boot & PostgreSQL..." />
            ) : error ? (
              <ErrorAlert
                title="Backend Unreachable"
                message={error.message}
                onRetry={refreshHealth}
              />
            ) : (
              <div>
                <div className="ff-status-row">
                  <span className="ff-status-label">Backend API</span>
                  <span className="ff-pill ff-pill-success">
                    <CheckCircle2 size={13} />
                    {healthData?.status || 'UP'}
                  </span>
                </div>
                <div className="ff-status-row">
                  <span className="ff-status-label">PostgreSQL</span>
                  <span className={`ff-pill ${isDbConnected ? 'ff-pill-success' : 'ff-pill-warn'}`}>
                    {healthData?.databaseStatus || 'UNKNOWN'}
                    {healthData?.databaseProduct ? ` (${healthData.databaseProduct})` : ''}
                  </span>
                </div>
                <div className="ff-status-row">
                  <span className="ff-status-label">Service</span>
                  <span>{healthData?.application || 'fleetflow-backend'}</span>
                </div>
                <div className="ff-status-row">
                  <span className="ff-status-label">Last Checked</span>
                  <span>{formatTimestamp(healthData?.timestamp)}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="ff-section">
        <div className="ff-container">
          <div className="ff-section-header">
            <h2>Core Operational Pillars</h2>
            <p>
              Built on a modular Spring Boot 3, PostgreSQL, and React architecture designed for
              role-based logistics workflows.
            </p>
          </div>

          <div className="ff-card-grid">
            {MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <article key={mod.title} className="ff-card">
                  <div className="ff-card-icon">
                    <Icon size={22} />
                  </div>
                  <h3>{mod.title}</h3>
                  <p>{mod.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}

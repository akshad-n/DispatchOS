import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  CheckCircle2,
  AlertTriangle,
  Navigation,
} from 'lucide-react';
import { trackingService } from '../services/trackingService';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorAlert } from '../components/ErrorAlert';
import { formatTimestamp, formatDate } from '../utils/formatters';

const WORKFLOW_STEPS = [
  { key: 'BOOKED', label: 'Booked' },
  { key: 'APPROVED', label: 'Approved' },
  { key: 'ASSIGNED', label: 'Assigned' },
  { key: 'PICKED_UP', label: 'Picked Up' },
  { key: 'IN_TRANSIT', label: 'In Transit' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
  { key: 'DELIVERED', label: 'Delivered' },
];

export function PublicTrackingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryParam = searchParams.get('q') || '';

  const [trackingNumber, setTrackingNumber] = useState(queryParam);
  const [trackingData, setTrackingData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchTracking = useCallback(async (code) => {
    if (!code || !code.trim()) return;
    setLoading(true);
    setError('');
    try {
      const response = await trackingService.getPublicTracking(code.trim());
      setTrackingData(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          `No shipment could be found with tracking number "${code}". Please verify and try again.`
      );
      setTrackingData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (queryParam) {
      setTrackingNumber(queryParam);
      fetchTracking(queryParam);
    }
  }, [queryParam, fetchTracking]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!trackingNumber.trim()) return;
    setSearchParams({ q: trackingNumber.trim() });
    fetchTracking(trackingNumber.trim());
  };

  const getStepIndex = (status) => {
    return WORKFLOW_STEPS.findIndex((s) => s.key === status);
  };

  const currentStepIndex = trackingData ? getStepIndex(trackingData.status) : -1;
  const isExceptionStatus =
    trackingData &&
    ['FAILED_DELIVERY', 'RETURNED', 'CANCELLED', 'REJECTED'].includes(trackingData.status);

  return (
    <div className="ff-public-tracker" style={{ padding: '2rem 1rem' }}>
      <div className="ff-container" style={{ maxWidth: '840px', margin: '0 auto' }}>
        {/* Search Header */}
        <div className="ff-card" style={{ textAlign: 'center', marginBottom: '1.5rem', padding: '2rem' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              backgroundColor: 'rgba(14, 165, 233, 0.12)',
              color: 'var(--ff-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1rem auto',
            }}
          >
            <Navigation size={26} />
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0 0 0.5rem 0' }}>
            Real-Time Logistics Tracker
          </h1>
          <p style={{ color: 'var(--ff-slate-500)', fontSize: '0.95rem', margin: '0 0 1.5rem 0' }}>
            Enter your tracking ID to monitor shipment status, movement milestones, and verified delivery timeline.
          </p>

          <form
            onSubmit={handleSubmit}
            style={{
              display: 'flex',
              gap: '0.75rem',
              maxWidth: '560px',
              margin: '0 auto',
            }}
          >
            <div style={{ position: 'relative', flex: 1 }}>
              <Search
                size={18}
                style={{
                  position: 'absolute',
                  left: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--ff-slate-400)',
                }}
              />
              <input
                type="text"
                required
                placeholder="e.g. FF-20261127-123456"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem 0.75rem 2.6rem',
                  fontSize: '0.95rem',
                  borderRadius: '10px',
                  border: '1px solid var(--ff-slate-300)',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                  textTransform: 'uppercase',
                }}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="ff-btn ff-btn-primary"
              style={{ padding: '0.75rem 1.5rem', fontWeight: 600 }}
            >
              {loading ? <LoadingSpinner label="" /> : 'Track'}
            </button>
          </form>
        </div>

        {error && <ErrorAlert message={error} />}

        {loading && (
          <div style={{ textAlign: 'center', padding: '3rem 0' }}>
            <LoadingSpinner label="Fetching live tracking telemetry..." />
          </div>
        )}

        {/* Tracking Result View */}
        {trackingData && !loading && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Status Banner */}
            <div
              className="ff-card"
              style={{
                borderLeft: `5px solid ${
                  trackingData.status === 'DELIVERED'
                    ? '#10b981'
                    : isExceptionStatus
                    ? '#ef4444'
                    : '#0ea5e9'
                }`,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  marginBottom: '1rem',
                }}
              >
                <div>
                  <span
                    style={{
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      color: 'var(--ff-slate-500)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                    }}
                  >
                    Tracking Number
                  </span>
                  <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '0.2rem 0 0 0' }}>
                    {trackingData.trackingNumber}
                  </h2>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span
                    className={`ff-pill ${
                      trackingData.status === 'DELIVERED'
                        ? 'ff-pill-success'
                        : isExceptionStatus
                        ? 'ff-pill-danger'
                        : 'ff-pill-primary'
                    }`}
                    style={{ fontSize: '0.85rem', padding: '0.4rem 0.85rem', fontWeight: 700 }}
                  >
                    {trackingData.status.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>

              {/* Exception Note if failed/cancelled */}
              {isExceptionStatus && (
                <div
                  style={{
                    backgroundColor: 'rgba(239, 68, 68, 0.08)',
                    borderRadius: '8px',
                    padding: '0.85rem 1rem',
                    marginBottom: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.65rem',
                    color: '#b91c1c',
                    fontSize: '0.9rem',
                  }}
                >
                  <AlertTriangle size={18} />
                  <span>
                    This shipment experienced an operational event: <strong>{trackingData.status}</strong>.
                    Our dispatch team is handling the routing.
                  </span>
                </div>
              )}

              {/* Quick Details Grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: '1rem',
                  backgroundColor: 'var(--ff-slate-50)',
                  borderRadius: '10px',
                  padding: '1rem',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--ff-slate-500)', fontWeight: 600 }}>
                    ORIGIN
                  </div>
                  <div style={{ fontWeight: 600, color: 'var(--ff-slate-800)', marginTop: '2px' }}>
                    {trackingData.pickupCity || 'Warehouse Hub'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--ff-slate-500)', fontWeight: 600 }}>
                    DESTINATION
                  </div>
                  <div style={{ fontWeight: 600, color: 'var(--ff-slate-800)', marginTop: '2px' }}>
                    {trackingData.destinationCity || 'Destination Area'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--ff-slate-500)', fontWeight: 600 }}>
                    EST. DELIVERY
                  </div>
                  <div style={{ fontWeight: 600, color: 'var(--ff-slate-800)', marginTop: '2px' }}>
                    {trackingData.expectedDeliveryDate
                      ? formatDate(trackingData.expectedDeliveryDate)
                      : 'Pending Scheduling'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--ff-slate-500)', fontWeight: 600 }}>
                    LAST REPORTED LOCATION
                  </div>
                  <div style={{ fontWeight: 600, color: 'var(--ff-slate-800)', marginTop: '2px' }}>
                    {trackingData.currentLocation || 'Depot'}
                  </div>
                </div>
              </div>
            </div>

            {/* Visual Workflow Milestones Stepper */}
            {!isExceptionStatus && (
              <div className="ff-card">
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.5rem' }}>
                  Progress Milestones
                </h3>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    position: 'relative',
                    overflowX: 'auto',
                    paddingBottom: '0.5rem',
                  }}
                >
                  {WORKFLOW_STEPS.map((step, idx) => {
                    const isDone = currentStepIndex > idx || trackingData.status === 'DELIVERED';
                    const isCurrent = currentStepIndex === idx;

                    return (
                      <div
                        key={step.key}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          flex: 1,
                          minWidth: '70px',
                          position: 'relative',
                          textAlign: 'center',
                        }}
                      >
                        <div
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '50%',
                            backgroundColor: isDone
                              ? '#10b981'
                              : isCurrent
                              ? '#0ea5e9'
                              : 'var(--ff-slate-200)',
                            color: isDone || isCurrent ? '#fff' : 'var(--ff-slate-500)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                            fontSize: '0.8rem',
                            boxShadow: isCurrent ? '0 0 0 4px rgba(14, 165, 233, 0.25)' : 'none',
                            zIndex: 2,
                            transition: 'all 0.2s ease',
                          }}
                        >
                          {isDone ? <CheckCircle2 size={16} /> : idx + 1}
                        </div>
                        <span
                          style={{
                            fontSize: '0.75rem',
                            fontWeight: isCurrent ? 700 : 500,
                            color: isCurrent
                              ? 'var(--ff-primary)'
                              : isDone
                              ? 'var(--ff-slate-800)'
                              : 'var(--ff-slate-400)',
                            marginTop: '0.4rem',
                          }}
                        >
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Tracking History Timeline */}
            <div className="ff-card">
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1.25rem' }}>
                Activity & Telemetry History
              </h3>

              {trackingData.history && trackingData.history.length > 0 ? (
                <div style={{ position: 'relative', paddingLeft: '1.5rem' }}>
                  {/* Timeline vertical bar */}
                  <div
                    style={{
                      position: 'absolute',
                      left: '6px',
                      top: '10px',
                      bottom: '10px',
                      width: '2px',
                      backgroundColor: 'var(--ff-slate-200)',
                    }}
                  />

                  {trackingData.history.map((event, idx) => (
                    <div
                      key={idx}
                      style={{
                        position: 'relative',
                        marginBottom: idx === trackingData.history.length - 1 ? 0 : '1.5rem',
                      }}
                    >
                      {/* Timeline dot */}
                      <div
                        style={{
                          position: 'absolute',
                          left: '-1.5rem',
                          top: '3px',
                          width: '14px',
                          height: '14px',
                          borderRadius: '50%',
                          backgroundColor:
                            idx === trackingData.history.length - 1
                              ? 'var(--ff-primary)'
                              : 'var(--ff-slate-400)',
                          border: '2px solid #fff',
                          boxShadow: '0 0 0 2px var(--ff-slate-200)',
                        }}
                      />

                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'baseline',
                          flexWrap: 'wrap',
                          gap: '0.5rem',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span
                            className="ff-pill ff-pill-primary"
                            style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', fontWeight: 600 }}
                          >
                            {event.status.replace(/_/g, ' ')}
                          </span>
                          <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--ff-slate-800)' }}>
                            {event.location || 'Depot'}
                          </span>
                        </div>
                        <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-400)' }}>
                          {formatTimestamp(event.timestamp)}
                        </span>
                      </div>

                      {event.remarks && (
                        <p style={{ margin: '0.35rem 0 0 0', fontSize: '0.875rem', color: 'var(--ff-slate-600)' }}>
                          {event.remarks}
                        </p>
                      )}

                      {event.latitude != null && event.longitude != null && (
                        <div
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            marginTop: '0.35rem',
                            fontSize: '0.75rem',
                            color: 'var(--ff-slate-500)',
                            backgroundColor: 'var(--ff-slate-100)',
                            padding: '2px 6px',
                            borderRadius: '4px',
                          }}
                        >
                          <Navigation size={11} />
                          <span>
                            GPS: {event.latitude.toFixed(4)}, {event.longitude.toFixed(4)}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--ff-slate-500)', fontSize: '0.9rem' }}>
                  No tracking events recorded yet.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

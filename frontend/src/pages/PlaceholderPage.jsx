import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, MapPin, Package, Search } from 'lucide-react';
import { shipmentService } from '../services/shipmentService';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorAlert } from '../components/ErrorAlert';
import { formatTimestamp } from '../utils/formatters';

export function PlaceholderPage({ mode }) {
  const isTrack = mode === 'track';

  const [trackingNumber, setTrackingNumber] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!trackingNumber.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await shipmentService.trackShipment(trackingNumber.trim());
      setResult(res.data);
    } catch (err) {
      setError(err.message || 'No shipment matching that tracking number could be located.');
    } finally {
      setLoading(false);
    }
  };

  if (!isTrack) {
    return (
      <section className="ff-section">
        <div className="ff-container">
          <div className="ff-card" style={{ maxWidth: '640px', margin: '0 auto' }}>
            <div className="ff-card-icon">
              <Lock size={22} />
            </div>
            <h3>Role-Based Portal Sign In</h3>
            <p style={{ marginBottom: '1.25rem' }}>
              Please sign in using your registered credentials.
            </p>
            <Link to="/login" className="ff-btn ff-btn-primary">
              Go to Sign In
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="ff-section">
      <div className="ff-container" style={{ maxWidth: '680px' }}>
        <div className="ff-card">
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <div className="ff-card-icon" style={{ margin: '0 auto 0.75rem auto' }}>
              <MapPin size={24} />
            </div>
            <h1 style={{ margin: 0, fontSize: '1.6rem', fontWeight: 800 }}>Public Shipment Tracker</h1>
            <p style={{ margin: 0, color: 'var(--ff-slate-500)', fontSize: '0.9rem' }}>
              Enter your FleetFlow tracking number (e.g. <code>FF-20261127-XXXXXX</code>) to view real-time delivery status
            </p>
          </div>

          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search
                size={16}
                style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--ff-slate-500)' }}
              />
              <input
                type="text"
                required
                placeholder="Enter tracking number..."
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.65rem 0.75rem 0.65rem 2.3rem',
                  borderRadius: '8px',
                  border: '1px solid var(--ff-slate-200)',
                  fontSize: '0.925rem',
                }}
              />
            </div>
            <button type="submit" disabled={loading} className="ff-btn ff-btn-primary">
              {loading ? <LoadingSpinner label="" /> : 'Track'}
            </button>
          </form>

          {error && <ErrorAlert message={error} />}

          {result && (
            <div
              style={{
                padding: '1.25rem',
                backgroundColor: 'var(--ff-slate-50)',
                borderRadius: '10px',
                border: '1px solid var(--ff-slate-200)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div>
                  <strong style={{ fontSize: '1.15rem' }}>{result.trackingNumber}</strong>
                  <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--ff-slate-500)' }}>
                    Booked on {formatTimestamp(result.bookingDate)}
                  </span>
                </div>
                <span className="ff-pill ff-pill-warn" style={{ fontSize: '0.85rem' }}>
                  {result.status}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.88rem' }}>
                <div>
                  <span style={{ color: 'var(--ff-slate-500)', display: 'block', fontSize: '0.78rem' }}>ORIGIN</span>
                  <strong>{result.pickupAddress}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--ff-slate-500)', display: 'block', fontSize: '0.78rem' }}>DESTINATION</span>
                  <strong>{result.destinationAddress}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--ff-slate-500)', display: 'block', fontSize: '0.78rem' }}>CARGO</span>
                  <span>{result.packageDescription} ({result.weight} kg)</span>
                </div>
                <div>
                  <span style={{ color: 'var(--ff-slate-500)', display: 'block', fontSize: '0.78rem' }}>EXPECTED DELIVERY</span>
                  <span>{result.expectedDeliveryDate || 'Standard Delivery'}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

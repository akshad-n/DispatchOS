import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, CheckCircle2, Clock, MapPin, ShieldCheck, User } from 'lucide-react';
import { driverService } from '../services/driverService';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorAlert } from '../components/ErrorAlert';
import { Modal } from '../components/Modal';
import { useAuth } from '../hooks/useAuth';
import { formatTimestamp } from '../utils/formatters';

const DRIVER_AVAILABILITY = ['AVAILABLE', 'ON_DUTY', 'ON_LEAVE', 'SUSPENDED'];

export function DriverDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const canManage = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const [driver, setDriver] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Edit State
  const [editOpen, setEditOpen] = useState(false);
  const [editData, setEditData] = useState({});
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');

  const loadDriver = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await driverService.getDriverById(id);
      setDriver(res.data);
      setEditData({
        fullName: res.data.fullName,
        phone: res.data.phone || '',
        licenceNumber: res.data.licenceNumber,
        licenceExpiry: res.data.licenceExpiry,
        experienceYears: res.data.experienceYears,
        address: res.data.address || '',
        availabilityStatus: res.data.availabilityStatus,
      });
    } catch (err) {
      setError(err.message || 'Failed to load driver');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDriver();
  }, [loadDriver]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setEditError('');
    setEditLoading(true);
    try {
      const res = await driverService.updateDriver(id, editData);
      setDriver(res.data);
      setEditOpen(false);
    } catch (err) {
      setEditError(err.message || 'Failed to update driver');
    } finally {
      setEditLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="ff-container" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
        <LoadingSpinner label="Loading driver dossier..." />
      </div>
    );
  }

  if (error || !driver) {
    return (
      <div className="ff-container" style={{ padding: '4rem 1.5rem' }}>
        <ErrorAlert title="Driver Not Found" message={error} onRetry={loadDriver} />
        <div style={{ marginTop: '1rem' }}>
          <Link to="/drivers" className="ff-btn ff-btn-outline">
            &larr; Back to Driver Roster
          </Link>
        </div>
      </div>
    );
  }

  const isLicenceExpired = new Date(driver.licenceExpiry) < new Date();
  const isExpiringSoon = new Date(driver.licenceExpiry) < new Date(Date.now() + 30 * 86400000);

  return (
    <section className="ff-section">
      <div className="ff-container" style={{ maxWidth: '840px' }}>
        <div style={{ marginBottom: '1.25rem' }}>
          <Link to="/drivers" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--ff-blue-600)', fontSize: '0.9rem', fontWeight: 600 }}>
            <ArrowLeft size={16} /> Back to Driver Roster
          </Link>
        </div>

        {isLicenceExpired && (
          <div style={{ marginBottom: '1.25rem', padding: '0.85rem 1rem', backgroundColor: 'var(--ff-error-bg)', color: 'var(--ff-error-text)', borderRadius: '8px', border: '1px solid var(--ff-error-border)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertTriangle size={18} />
            <span><strong>Licence Expired:</strong> In accordance with business rules, this driver cannot be assigned to any deliveries until their licence is renewed.</span>
          </div>
        )}

        <div className="ff-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <div className="ff-card-icon" style={{ margin: 0 }}>
                <User size={24} />
              </div>
              <div>
                <h1 style={{ margin: 0, fontSize: '1.6rem', fontWeight: 800 }}>
                  {driver.fullName}
                </h1>
                <span style={{ color: 'var(--ff-slate-500)', fontSize: '0.9rem' }}>
                  {driver.email} &bull; {driver.phone || 'No phone recorded'}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <span className={`ff-pill ${driver.availabilityStatus === 'AVAILABLE' ? 'ff-pill-success' : 'ff-pill-warn'}`} style={{ fontSize: '0.88rem' }}>
                {driver.availabilityStatus}
              </span>
              {canManage && (
                <button type="button" className="ff-btn ff-btn-primary" onClick={() => setEditOpen(true)}>
                  Edit Driver
                </button>
              )}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', padding: '1.25rem', backgroundColor: 'var(--ff-slate-50)', borderRadius: '10px' }}>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', display: 'block' }}>Driving Licence</span>
              <strong style={{ fontSize: '1.05rem' }}>{driver.licenceNumber}</strong>
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', display: 'block' }}>Licence Expiry</span>
              <strong style={{ fontSize: '1.05rem', color: isExpiringSoon ? 'var(--ff-error-text)' : 'inherit' }}>
                {driver.licenceExpiry}
              </strong>
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', display: 'block' }}>Commercial Experience</span>
              <strong style={{ fontSize: '1.05rem' }}>{driver.experienceYears} Years</strong>
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', display: 'block' }}>Base Address</span>
              <strong style={{ fontSize: '0.95rem' }}>{driver.address || '—'}</strong>
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', display: 'block' }}>Member Record Created</span>
              <strong style={{ fontSize: '0.9rem' }}>{formatTimestamp(driver.createdAt)}</strong>
            </div>
          </div>

          {/* Shipment Assignment History Placeholder */}
          <div style={{ marginTop: '2rem', borderTop: '1px solid var(--ff-slate-200)', paddingTop: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <Clock size={18} color="var(--ff-blue-600)" />
              <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Delivery &amp; Assignment History</h3>
            </div>
            <p style={{ margin: 0, color: 'var(--ff-slate-500)', fontSize: '0.88rem' }}>
              Active and past delivery assignments, route history, and on-time performance metrics will be populated in Phase 4 (Shipment &amp; Dispatch Modules).
            </p>
          </div>
        </div>

        {/* Edit Driver Modal */}
        <Modal isOpen={editOpen} onClose={() => setEditOpen(false)} title={`Update Driver Profile: ${driver.fullName}`}>
          {editError && (
            <div style={{ marginBottom: '1rem' }}>
              <ErrorAlert message={editError} />
            </div>
          )}

          <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={editData.fullName || ''}
                  onChange={(e) => setEditData({ ...editData, fullName: e.target.value })}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={editData.phone || ''}
                  onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Licence Number
                </label>
                <input
                  type="text"
                  required
                  value={editData.licenceNumber || ''}
                  onChange={(e) => setEditData({ ...editData, licenceNumber: e.target.value })}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Licence Expiry
                </label>
                <input
                  type="date"
                  required
                  value={editData.licenceExpiry || ''}
                  onChange={(e) => setEditData({ ...editData, licenceExpiry: e.target.value })}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Experience (Years)
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={editData.experienceYears || 0}
                  onChange={(e) => setEditData({ ...editData, experienceYears: parseInt(e.target.value, 10) || 0 })}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Availability Status
                </label>
                <select
                  value={editData.availabilityStatus || 'AVAILABLE'}
                  onChange={(e) => setEditData({ ...editData, availabilityStatus: e.target.value })}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                >
                  {DRIVER_AVAILABILITY.map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                Address
              </label>
              <input
                type="text"
                value={editData.address || ''}
                onChange={(e) => setEditData({ ...editData, address: e.target.value })}
                style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button type="button" className="ff-btn ff-btn-outline" onClick={() => setEditOpen(false)}>
                Cancel
              </button>
              <button type="submit" disabled={editLoading} className="ff-btn ff-btn-primary">
                {editLoading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </section>
  );
}

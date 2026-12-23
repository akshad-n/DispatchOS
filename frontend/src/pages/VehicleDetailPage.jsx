import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Gauge, Shield, Truck, Wrench } from 'lucide-react';
import { vehicleService } from '../services/vehicleService';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorAlert } from '../components/ErrorAlert';
import { Modal } from '../components/Modal';
import { useAuth } from '../hooks/useAuth';
import { formatTimestamp } from '../utils/formatters';

const VEHICLE_STATUSES = ['AVAILABLE', 'ON_TRIP', 'MAINTENANCE', 'INACTIVE'];

export function VehicleDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const canManage = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Edit Modal State
  const [editOpen, setEditOpen] = useState(false);
  const [editData, setEditData] = useState({});
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');

  const loadVehicle = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await vehicleService.getVehicleById(id);
      setVehicle(res.data);
      setEditData({
        registrationNumber: res.data.registrationNumber,
        vehicleType: res.data.vehicleType,
        model: res.data.model,
        capacity: res.data.capacity,
        fuelType: res.data.fuelType,
        insuranceExpiry: res.data.insuranceExpiry,
        registrationDate: res.data.registrationDate,
        odometerReading: res.data.odometerReading,
        status: res.data.status,
      });
    } catch (err) {
      setError(err.message || 'Failed to fetch vehicle');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadVehicle();
  }, [loadVehicle]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setEditError('');
    setEditLoading(true);
    try {
      const res = await vehicleService.updateVehicle(id, editData);
      setVehicle(res.data);
      setEditOpen(false);
    } catch (err) {
      setEditError(err.message || 'Failed to update vehicle');
    } finally {
      setEditLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="ff-container" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
        <LoadingSpinner label="Loading vehicle specifications..." />
      </div>
    );
  }

  if (error || !vehicle) {
    return (
      <div className="ff-container" style={{ padding: '4rem 1.5rem' }}>
        <ErrorAlert title="Vehicle Not Found" message={error} onRetry={loadVehicle} />
        <div style={{ marginTop: '1rem' }}>
          <Link to="/vehicles" className="ff-btn ff-btn-outline">
            &larr; Back to Vehicles
          </Link>
        </div>
      </div>
    );
  }

  return (
    <section className="ff-section">
      <div className="ff-container" style={{ maxWidth: '840px' }}>
        <div style={{ marginBottom: '1.25rem' }}>
          <Link to="/vehicles" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--ff-blue-600)', fontSize: '0.9rem', fontWeight: 600 }}>
            <ArrowLeft size={16} /> Back to Fleet Vehicles
          </Link>
        </div>

        <div className="ff-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <div className="ff-card-icon" style={{ margin: 0 }}>
                <Truck size={24} />
              </div>
              <div>
                <h1 style={{ margin: 0, fontSize: '1.6rem', fontWeight: 800 }}>
                  {vehicle.registrationNumber}
                </h1>
                <span style={{ color: 'var(--ff-slate-500)', fontSize: '0.9rem' }}>
                  {vehicle.model} &bull; {vehicle.vehicleType}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <span className={`ff-pill ${vehicle.status === 'AVAILABLE' ? 'ff-pill-success' : 'ff-pill-warn'}`} style={{ fontSize: '0.88rem' }}>
                {vehicle.status}
              </span>
              {canManage && (
                <button type="button" className="ff-btn ff-btn-primary" onClick={() => setEditOpen(true)}>
                  Edit Vehicle
                </button>
              )}
            </div>
          </div>

          {/* Details Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', padding: '1.25rem', backgroundColor: 'var(--ff-slate-50)', borderRadius: '10px' }}>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', display: 'block' }}>Payload Capacity</span>
              <strong style={{ fontSize: '1.05rem' }}>{vehicle.capacity} kg</strong>
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', display: 'block' }}>Fuel Type</span>
              <strong style={{ fontSize: '1.05rem' }}>{vehicle.fuelType}</strong>
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', display: 'block' }}>Odometer Reading</span>
              <strong style={{ fontSize: '1.05rem' }}>{vehicle.odometerReading} km</strong>
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', display: 'block' }}>Registration Date</span>
              <strong style={{ fontSize: '1.05rem' }}>{vehicle.registrationDate}</strong>
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', display: 'block' }}>Insurance Expiry</span>
              <strong style={{ fontSize: '1.05rem' }}>{vehicle.insuranceExpiry}</strong>
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', display: 'block' }}>Created At</span>
              <strong style={{ fontSize: '0.9rem' }}>{formatTimestamp(vehicle.createdAt)}</strong>
            </div>
          </div>

          {/* Service History Placeholder */}
          <div style={{ marginTop: '2rem', borderTop: '1px solid var(--ff-slate-200)', paddingTop: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <Wrench size={18} color="var(--ff-blue-600)" />
              <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Maintenance &amp; Service History</h3>
            </div>
            <p style={{ margin: 0, color: 'var(--ff-slate-500)', fontSize: '0.88rem' }}>
              Service logs, maintenance scheduling, and repair expense tracking for {vehicle.registrationNumber} will be managed in Phase 5 (Maintenance &amp; Expense Management).
            </p>
          </div>
        </div>

        {/* Edit Modal */}
        <Modal isOpen={editOpen} onClose={() => setEditOpen(false)} title={`Edit Vehicle: ${vehicle.registrationNumber}`}>
          {editError && (
            <div style={{ marginBottom: '1rem' }}>
              <ErrorAlert message={editError} />
            </div>
          )}

          <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Model
                </label>
                <input
                  type="text"
                  required
                  value={editData.model || ''}
                  onChange={(e) => setEditData({ ...editData, model: e.target.value })}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Status
                </label>
                <select
                  value={editData.status || 'AVAILABLE'}
                  onChange={(e) => setEditData({ ...editData, status: e.target.value })}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                >
                  {VEHICLE_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Capacity (kg)
                </label>
                <input
                  type="number"
                  min="1"
                  step="0.1"
                  value={editData.capacity || 0}
                  onChange={(e) => setEditData({ ...editData, capacity: parseFloat(e.target.value) || 0 })}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Odometer (km)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={editData.odometerReading || 0}
                  onChange={(e) => setEditData({ ...editData, odometerReading: parseFloat(e.target.value) || 0 })}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Insurance Expiry
                </label>
                <input
                  type="date"
                  required
                  value={editData.insuranceExpiry || ''}
                  onChange={(e) => setEditData({ ...editData, insuranceExpiry: e.target.value })}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Registration Date
                </label>
                <input
                  type="date"
                  required
                  value={editData.registrationDate || ''}
                  onChange={(e) => setEditData({ ...editData, registrationDate: e.target.value })}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button type="button" className="ff-btn ff-btn-outline" onClick={() => setEditOpen(false)}>
                Cancel
              </button>
              <button type="submit" disabled={editLoading} className="ff-btn ff-btn-primary">
                {editLoading ? 'Updating...' : 'Update Vehicle'}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </section>
  );
}

import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, ShieldAlert, Truck, User } from 'lucide-react';
import { assignmentService } from '../services/assignmentService';
import { Modal } from './Modal';
import { ErrorAlert } from './ErrorAlert';
import { LoadingSpinner } from './LoadingSpinner';

export function AssignmentModal({ isOpen, onClose, shipment, onAssigned }) {
  const [drivers, setDrivers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState('');

  const [selectedDriverId, setSelectedDriverId] = useState('');
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    if (!isOpen || !shipment) return;

    const loadResources = async () => {
      setLoading(true);
      setError('');
      try {
        const [driversRes, vehiclesRes] = await Promise.all([
          assignmentService.getAvailableDrivers(),
          assignmentService.getAvailableVehicles(shipment.weight),
        ]);
        setDrivers(driversRes.data || []);
        setVehicles(vehiclesRes.data || []);
        if (driversRes.data?.length > 0) setSelectedDriverId(driversRes.data[0].id);
        if (vehiclesRes.data?.length > 0) setSelectedVehicleId(vehiclesRes.data[0].id);
      } catch (err) {
        setError(err.message || 'Failed to load available resources');
      } finally {
        setLoading(false);
      }
    };

    loadResources();
  }, [isOpen, shipment]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedDriverId || !selectedVehicleId) {
      setError('Both a driver and a vehicle must be selected');
      return;
    }
    setSubmitLoading(true);
    setError('');
    try {
      await assignmentService.assignShipment(shipment.id, {
        driverId: Number(selectedDriverId),
        vehicleId: Number(selectedVehicleId),
        remarks,
      });
      onAssigned();
      onClose();
    } catch (err) {
      setError(err.message || 'Assignment failed. Resource may have been reserved.');
    } finally {
      setSubmitLoading(false);
    }
  };

  if (!shipment) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Dispatch Assignment: ${shipment.trackingNumber}`}
      maxWidth="620px"
    >
      {error && (
        <div style={{ marginBottom: '1.25rem' }}>
          <ErrorAlert message={error} />
        </div>
      )}

      <div
        style={{
          padding: '0.85rem 1rem',
          backgroundColor: 'var(--ff-slate-50)',
          borderRadius: '8px',
          marginBottom: '1.25rem',
          fontSize: '0.88rem',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
          <span>Cargo Weight:</span>
          <strong>{shipment.weight} kg</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
          <span>Shipment Type:</span>
          <span className="ff-pill ff-pill-warn" style={{ padding: '0.1rem 0.5rem', fontSize: '0.75rem' }}>
            {shipment.shipmentType}
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Destination:</span>
          <span>{shipment.destinationAddress}</span>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '2rem', textAlign: 'center' }}>
          <LoadingSpinner label="Auditing available fleet vehicles & compliant drivers..." />
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          {/* Driver Selection */}
          <div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
              <User size={15} color="var(--ff-blue-600)" />
              Assign Available Driver *
            </label>
            {drivers.length === 0 ? (
              <div style={{ padding: '0.65rem 0.85rem', backgroundColor: 'var(--ff-warn-bg)', color: 'var(--ff-warn-text)', borderRadius: '8px', fontSize: '0.85rem' }}>
                <AlertCircle size={15} style={{ verticalAlign: '-2px', marginRight: '4px' }} />
                No available drivers with a valid commercial licence found.
              </div>
            ) : (
              <select
                value={selectedDriverId}
                onChange={(e) => setSelectedDriverId(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.65rem',
                  borderRadius: '8px',
                  border: '1px solid var(--ff-slate-200)',
                  fontSize: '0.9rem',
                }}
              >
                {drivers.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.fullName} ({d.licenceNumber} &bull; Exp: {d.licenceExpiry})
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Vehicle Selection */}
          <div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
              <Truck size={15} color="var(--ff-blue-600)" />
              Assign Fleet Vehicle (Capacity &ge; {shipment.weight} kg) *
            </label>
            {vehicles.length === 0 ? (
              <div style={{ padding: '0.65rem 0.85rem', backgroundColor: 'var(--ff-warn-bg)', color: 'var(--ff-warn-text)', borderRadius: '8px', fontSize: '0.85rem' }}>
                <AlertCircle size={15} style={{ verticalAlign: '-2px', marginRight: '4px' }} />
                No available vehicles capable of carrying {shipment.weight} kg.
              </div>
            ) : (
              <select
                value={selectedVehicleId}
                onChange={(e) => setSelectedVehicleId(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.65rem',
                  borderRadius: '8px',
                  border: '1px solid var(--ff-slate-200)',
                  fontSize: '0.9rem',
                }}
              >
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.registrationNumber} &bull; {v.model} ({v.vehicleType} &bull; Cap: {v.capacity} kg)
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
              Dispatch Remarks / Instructions
            </label>
            <input
              type="text"
              placeholder="e.g. Priority fragile loading required at gate 4"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              style={{
                width: '100%',
                padding: '0.65rem',
                borderRadius: '8px',
                border: '1px solid var(--ff-slate-200)',
                fontSize: '0.9rem',
              }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button type="button" className="ff-btn ff-btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitLoading || drivers.length === 0 || vehicles.length === 0}
              className="ff-btn ff-btn-primary"
            >
              {submitLoading ? 'Executing Dispatch...' : 'Confirm Assignment'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}

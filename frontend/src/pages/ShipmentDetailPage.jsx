import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  DollarSign,
  MapPin,
  Package,
  Phone,
  ShieldCheck,
  Truck,
  User,
  X,
} from 'lucide-react';
import { shipmentService } from '../services/shipmentService';
import { assignmentService } from '../services/assignmentService';
import { trackingService } from '../services/trackingService';
import { AssignmentModal } from '../components/AssignmentModal';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorAlert } from '../components/ErrorAlert';
import { useAuth } from '../hooks/useAuth';
import { formatTimestamp } from '../utils/formatters';

export function ShipmentDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const isStaff = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const [shipment, setShipment] = useState(null);
  const [activeAssignment, setActiveAssignment] = useState(null);
  const [assignmentHistory, setAssignmentHistory] = useState([]);
  const [trackingEvents, setTrackingEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [assignModalOpen, setAssignModalOpen] = useState(false);

  const loadShipmentData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const shipRes = await shipmentService.getShipmentById(id);
      setShipment(shipRes.data);

      try {
        const assignRes = await assignmentService.getActiveAssignment(id);
        setActiveAssignment(assignRes.data);
      } catch {
        setActiveAssignment(null);
      }

      if (isStaff) {
        try {
          const histRes = await assignmentService.getAssignmentHistory(id);
          setAssignmentHistory(histRes.data || []);
        } catch {
          setAssignmentHistory([]);
        }
      }

      try {
        const trackRes = await trackingService.getShipmentTracking(id);
        setTrackingEvents(trackRes.data || []);
      } catch {
        setTrackingEvents([]);
      }
    } catch (err) {
      setError(err.message || 'Failed to load shipment details');
    } finally {
      setLoading(false);
    }
  }, [id, isStaff]);

  useEffect(() => {
    loadShipmentData();
  }, [loadShipmentData]);

  const handleApproval = async (approved) => {
    const reason = !approved ? window.prompt('Reason for booking rejection:') : undefined;
    if (!approved && reason === null) return;
    try {
      await shipmentService.approveOrReject(id, { approved, rejectionReason: reason });
      loadShipmentData();
    } catch (err) {
      alert(err.message || 'Approval action failed');
    }
  };

  if (loading) {
    return (
      <div className="ff-container" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
        <LoadingSpinner label="Loading shipment manifest..." />
      </div>
    );
  }

  if (error || !shipment) {
    return (
      <div className="ff-container" style={{ padding: '4rem 1.5rem' }}>
        <ErrorAlert title="Shipment Not Found" message={error} onRetry={loadShipmentData} />
        <div style={{ marginTop: '1rem' }}>
          <Link to="/shipments" className="ff-btn ff-btn-outline">
            &larr; Back to Shipments
          </Link>
        </div>
      </div>
    );
  }

  const canAssign = isStaff && (shipment.status === 'APPROVED' || shipment.status === 'ASSIGNED');

  return (
    <section className="ff-section">
      <div className="ff-container" style={{ maxWidth: '880px' }}>
        <div style={{ marginBottom: '1.25rem' }}>
          <Link to="/shipments" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--ff-blue-600)', fontSize: '0.9rem', fontWeight: 600 }}>
            <ArrowLeft size={16} /> Back to Shipments
          </Link>
        </div>

        {/* Rejection Alert */}
        {shipment.status === 'REJECTED' && (
          <div style={{ marginBottom: '1.25rem', padding: '0.85rem 1rem', backgroundColor: 'var(--ff-error-bg)', color: 'var(--ff-error-text)', borderRadius: '8px', border: '1px solid var(--ff-error-border)' }}>
            <strong>Booking Rejected:</strong> {shipment.rejectionReason || 'Rejected by dispatch control.'}
          </div>
        )}

        {/* Main Card */}
        <div className="ff-card" style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <div className="ff-card-icon" style={{ margin: 0 }}>
                <Package size={24} />
              </div>
              <div>
                <h1 style={{ margin: 0, fontSize: '1.65rem', fontWeight: 800 }}>
                  {shipment.trackingNumber}
                </h1>
                <span style={{ color: 'var(--ff-slate-500)', fontSize: '0.88rem' }}>
                  Booked on {formatTimestamp(shipment.bookingDate)} &bull; {shipment.shipmentType}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <span className={`ff-pill ${shipment.status === 'DELIVERED' ? 'ff-pill-success' : 'ff-pill-warn'}`} style={{ fontSize: '0.9rem' }}>
                {shipment.status}
              </span>

              <Link
                to={`/track?q=${shipment.trackingNumber}`}
                className="ff-btn ff-btn-outline"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <MapPin size={14} /> Live Tracker
              </Link>

              {isStaff && shipment.status === 'BOOKED' && (
                <>
                  <button type="button" className="ff-btn ff-btn-primary" onClick={() => handleApproval(true)}>
                    <Check size={14} /> Approve
                  </button>
                  <button type="button" className="ff-btn ff-btn-outline" style={{ color: 'var(--ff-error-text)' }} onClick={() => handleApproval(false)}>
                    <X size={14} /> Reject
                  </button>
                </>
              )}

              {canAssign && (
                <button type="button" className="ff-btn ff-btn-primary" onClick={() => setAssignModalOpen(true)}>
                  <Truck size={14} /> {activeAssignment ? 'Reassign Dispatch' : 'Assign Driver & Vehicle'}
                </button>
              )}
            </div>
          </div>

          {/* Details Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', padding: '1.25rem', backgroundColor: 'var(--ff-slate-50)', borderRadius: '10px' }}>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', display: 'block' }}>Customer</span>
              <strong style={{ fontSize: '1.05rem' }}>{shipment.customerName}</strong>
              <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', display: 'block' }}>{shipment.customerEmail}</span>
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', display: 'block' }}>Cargo Weight</span>
              <strong style={{ fontSize: '1.05rem' }}>{shipment.weight} kg</strong>
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', display: 'block' }}>Shipping Fee</span>
              <strong style={{ fontSize: '1.05rem', color: 'var(--ff-blue-700)' }}>
                ${Number(shipment.shippingCost).toFixed(2)}
              </strong>
              <span className="ff-pill ff-pill-warn" style={{ fontSize: '0.72rem', padding: '0.1rem 0.4rem' }}>
                {shipment.paymentStatus}
              </span>
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', display: 'block' }}>Expected Delivery</span>
              <strong style={{ fontSize: '1.05rem' }}>{shipment.expectedDeliveryDate || 'Standard Transit'}</strong>
            </div>

            <div style={{ gridColumn: '1 / -1', borderTop: '1px solid var(--ff-slate-200)', paddingTop: '0.85rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', display: 'block' }}>Route Details</span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '0.25rem' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--ff-blue-600)' }}>ORIGIN:</span>
                  <p style={{ margin: 0, fontSize: '0.925rem' }}>{shipment.pickupAddress}</p>
                </div>
                <div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--ff-blue-600)' }}>DESTINATION:</span>
                  <p style={{ margin: 0, fontSize: '0.925rem' }}>{shipment.destinationAddress}</p>
                </div>
              </div>
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', display: 'block' }}>Package Description</span>
              <p style={{ margin: 0, fontSize: '0.925rem' }}>{shipment.packageDescription}</p>
            </div>
          </div>
        </div>

        {/* Current Active Assignment Card */}
        <div className="ff-card" style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Truck size={20} color="var(--ff-blue-600)" />
              <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700 }}>Dispatch &amp; Delivery Resources</h2>
            </div>
            {activeAssignment && (
              <span className="ff-pill ff-pill-success">
                ACTIVE ASSIGNMENT
              </span>
            )}
          </div>

          {activeAssignment ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', padding: '1rem', backgroundColor: 'var(--ff-slate-50)', borderRadius: '8px' }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', display: 'block' }}>Assigned Driver</span>
                <strong style={{ fontSize: '1.05rem', display: 'block' }}>{activeAssignment.driverName}</strong>
                <span style={{ fontSize: '0.82rem', color: 'var(--ff-slate-500)' }}>
                  Licence: <code>{activeAssignment.driverLicence}</code> &bull; Phone: {activeAssignment.driverPhone || '—'}
                </span>
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', display: 'block' }}>Assigned Vehicle</span>
                <strong style={{ fontSize: '1.05rem', display: 'block' }}>{activeAssignment.vehicleRegistrationNumber}</strong>
                <span style={{ fontSize: '0.82rem', color: 'var(--ff-slate-500)' }}>
                  {activeAssignment.vehicleModel} &bull; Capacity: {activeAssignment.vehicleCapacity} kg
                </span>
              </div>
              {activeAssignment.remarks && (
                <div style={{ gridColumn: '1 / -1' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)' }}>Dispatch Remarks: </span>
                  <em>{activeAssignment.remarks}</em>
                </div>
              )}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--ff-slate-500)' }}>
              <p style={{ margin: '0 0 0.75rem 0' }}>No driver or vehicle has been dispatched for this shipment yet.</p>
              {canAssign && (
                <button type="button" className="ff-btn ff-btn-primary" onClick={() => setAssignModalOpen(true)}>
                  Assign Dispatch Resources Now
                </button>
              )}
            </div>
          )}
        </div>

        {/* Tracking & Milestone Timeline */}
        <div className="ff-card" style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clock size={20} color="var(--ff-blue-600)" />
              <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700 }}>Tracking History &amp; Milestone Log</h2>
            </div>
            <span style={{ fontSize: '0.85rem', color: 'var(--ff-slate-500)' }}>
              {trackingEvents.length} event{trackingEvents.length === 1 ? '' : 's'} recorded
            </span>
          </div>

          {trackingEvents.length > 0 ? (
            <div style={{ position: 'relative', paddingLeft: '1.5rem' }}>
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
              {trackingEvents.map((event, idx) => (
                <div
                  key={event.id || idx}
                  style={{
                    position: 'relative',
                    marginBottom: idx === trackingEvents.length - 1 ? 0 : '1.25rem',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      left: '-1.5rem',
                      top: '4px',
                      width: '14px',
                      height: '14px',
                      borderRadius: '50%',
                      backgroundColor:
                        idx === trackingEvents.length - 1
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
                      <strong style={{ fontSize: '0.9rem', color: 'var(--ff-slate-800)' }}>
                        {event.location || 'Depot'}
                      </strong>
                    </div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)' }}>
                      {formatTimestamp(event.updatedAt)} &bull; By: {event.updatedBy}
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
                        display: 'inline-block',
                        marginTop: '0.35rem',
                        fontSize: '0.75rem',
                        color: 'var(--ff-slate-500)',
                        backgroundColor: 'var(--ff-slate-100)',
                        padding: '2px 6px',
                        borderRadius: '4px',
                      }}
                    >
                      GPS: {event.latitude.toFixed(4)}, {event.longitude.toFixed(4)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--ff-slate-500)', fontSize: '0.9rem', margin: 0 }}>
              No tracking events have been recorded for this shipment yet.
            </p>
          )}
        </div>

        {/* Assignment History Audit for Staff */}
        {isStaff && assignmentHistory.length > 1 && (
          <div className="ff-card">
            <h3 style={{ margin: '0 0 0.75rem 0', fontSize: '1.1rem' }}>Assignment Audit Log</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {assignmentHistory.map((h) => (
                <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.65rem 0.85rem', borderBottom: '1px solid var(--ff-slate-200)', fontSize: '0.85rem' }}>
                  <span>
                    Driver: <strong>{h.driverName}</strong> | Vehicle: <strong>{h.vehicleRegistrationNumber}</strong>
                  </span>
                  <span>
                    <span className="ff-pill ff-pill-warn" style={{ fontSize: '0.75rem', marginRight: '0.5rem' }}>{h.assignmentStatus}</span>
                    {formatTimestamp(h.assignedAt)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Assignment Modal */}
        <AssignmentModal
          isOpen={assignModalOpen}
          onClose={() => setAssignModalOpen(false)}
          shipment={shipment}
          onAssigned={loadShipmentData}
        />
      </div>
    </section>
  );
}

import { useState, useEffect, useCallback } from 'react';
import {
  Truck,
  MapPin,
  Phone,
  User,
  Package,
  Calendar,
  CheckCircle2,
  Navigation,
  RefreshCw,
} from 'lucide-react';
import { trackingService } from '../services/trackingService';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorAlert } from '../components/ErrorAlert';
import { Modal } from '../components/Modal';
import { formatDate } from '../utils/formatters';

const PERMITTED_DRIVER_TRANSITIONS = {
  ASSIGNED: [
    { value: 'PICKED_UP', label: 'Mark as Picked Up (From Sender)' },
  ],
  PICKED_UP: [
    { value: 'IN_TRANSIT', label: 'Mark as In Transit (On Route)' },
  ],
  IN_TRANSIT: [
    { value: 'OUT_FOR_DELIVERY', label: 'Out for Delivery (Final Mile)' },
    { value: 'FAILED_DELIVERY', label: 'Report Delivery Attempt Failed' },
  ],
  OUT_FOR_DELIVERY: [
    { value: 'DELIVERED', label: 'Confirm Successful Delivery' },
    { value: 'FAILED_DELIVERY', label: 'Report Delivery Attempt Failed' },
    { value: 'RETURNED', label: 'Return to Hub / Warehouse' },
  ],
  FAILED_DELIVERY: [
    { value: 'OUT_FOR_DELIVERY', label: 'Re-attempt Delivery' },
    { value: 'RETURNED', label: 'Return Package to Sender' },
  ],
};

export function DriverDeliveriesPage() {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Update Status Modal State
  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const [targetStatus, setTargetStatus] = useState('');
  const [locationText, setLocationText] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [remarks, setRemarks] = useState('');
  const [updating, setUpdating] = useState(false);
  const [modalError, setModalError] = useState('');

  const loadDeliveries = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await trackingService.getDriverDeliveries();
      setDeliveries(response.data || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load driver delivery assignments');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDeliveries();
  }, [loadDeliveries]);

  const openStatusModal = (delivery) => {
    setSelectedDelivery(delivery);
    const options = PERMITTED_DRIVER_TRANSITIONS[delivery.status] || [];
    setTargetStatus(options.length > 0 ? options[0].value : '');
    setLocationText('');
    setLatitude('');
    setLongitude('');
    setRemarks('');
    setModalError('');
  };

  const handleSimulateOrDetectLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLatitude(pos.coords.latitude.toFixed(6));
          setLongitude(pos.coords.longitude.toFixed(6));
          if (!locationText) {
            setLocationText('Live GPS Coordinates Recorded');
          }
        },
        () => {
          // Fallback simulation for dev/desktop testing
          setLatitude('12.9716');
          setLongitude('77.5946');
          if (!locationText) {
            setLocationText('Metro Depot Hub (Simulated GPS)');
          }
        }
      );
    } else {
      setLatitude('12.9716');
      setLongitude('77.5946');
    }
  };

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    if (!selectedDelivery || !targetStatus) return;

    setUpdating(true);
    setModalError('');
    try {
      await trackingService.updateDriverDeliveryStatus(selectedDelivery.shipmentId, {
        status: targetStatus,
        location: locationText.trim() || undefined,
        latitude: latitude ? parseFloat(latitude) : undefined,
        longitude: longitude ? parseFloat(longitude) : undefined,
        remarks: remarks.trim() || undefined,
      });

      setSuccessMsg(`Shipment #${selectedDelivery.trackingNumber} status updated to ${targetStatus}!`);
      setSelectedDelivery(null);
      await loadDeliveries();
    } catch (err) {
      setModalError(err.response?.data?.message || err.message || 'Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="ff-driver-portal" style={{ padding: '2rem 1rem' }}>
      <div className="ff-container" style={{ maxWidth: '960px', margin: '0 auto' }}>
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1.5rem',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: '1.6rem', fontWeight: 800 }}>Driver Delivery Portal</h1>
            <p style={{ margin: '0.25rem 0 0 0', color: 'var(--ff-slate-500)', fontSize: '0.9rem' }}>
              Real-time route assignments, address verification, and delivery milestone submissions.
            </p>
          </div>
          <button
            type="button"
            className="ff-btn ff-btn-secondary"
            onClick={loadDeliveries}
            disabled={loading}
          >
            <RefreshCw size={14} className={loading ? 'ff-spin' : ''} />
            Refresh
          </button>
        </div>

        {successMsg && (
          <div
            style={{
              backgroundColor: '#ecfdf5',
              border: '1px solid #10b981',
              color: '#065f46',
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <CheckCircle2 size={16} />
            <span>{successMsg}</span>
          </div>
        )}

        {error && <ErrorAlert message={error} />}

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem 0' }}>
            <LoadingSpinner label="Loading assigned deliveries..." />
          </div>
        ) : deliveries.length === 0 ? (
          <div className="ff-card" style={{ textAlign: 'center', padding: '3.5rem 1rem' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                color: '#10b981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1rem auto',
              }}
            >
              <CheckCircle2 size={28} />
            </div>
            <h3 style={{ margin: '0 0 0.5rem 0', fontWeight: 700 }}>All Caught Up!</h3>
            <p style={{ color: 'var(--ff-slate-500)', maxWidth: '420px', margin: '0 auto' }}>
              You do not have any active shipments assigned right now. Check back when dispatch assigns your next route.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {deliveries.map((delivery) => {
              const permitted = PERMITTED_DRIVER_TRANSITIONS[delivery.status] || [];
              const canUpdate = permitted.length > 0;

              return (
                <div key={delivery.shipmentId} className="ff-card" style={{ padding: '1.5rem' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      flexWrap: 'wrap',
                      gap: '0.75rem',
                      marginBottom: '1rem',
                      borderBottom: '1px solid var(--ff-slate-100)',
                      paddingBottom: '0.75rem',
                    }}
                  >
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--ff-slate-400)', fontWeight: 600 }}>
                        TRACKING NUMBER
                      </span>
                      <h3 style={{ margin: '2px 0 0 0', fontSize: '1.25rem', fontWeight: 800 }}>
                        {delivery.trackingNumber}
                      </h3>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span className="ff-pill ff-pill-primary" style={{ fontWeight: 700 }}>
                        {delivery.status.replace(/_/g, ' ')}
                      </span>
                      <span className="ff-pill ff-pill-secondary">
                        <Truck size={12} /> {delivery.vehicleRegistration}
                      </span>
                    </div>
                  </div>

                  {/* Route & Customer Details */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                      gap: '1.25rem',
                      marginBottom: '1.25rem',
                    }}
                  >
                    {/* Pickup Address */}
                    <div
                      style={{
                        backgroundColor: 'var(--ff-slate-50)',
                        borderRadius: '8px',
                        padding: '1rem',
                        borderLeft: '4px solid #f59e0b',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          color: '#d97706',
                          marginBottom: '0.35rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <MapPin size={13} /> PICKUP LOCATION
                      </div>
                      <div style={{ fontWeight: 600, color: 'var(--ff-slate-800)', fontSize: '0.9rem' }}>
                        {delivery.pickupAddress}
                      </div>
                    </div>

                    {/* Destination Address */}
                    <div
                      style={{
                        backgroundColor: 'var(--ff-slate-50)',
                        borderRadius: '8px',
                        padding: '1rem',
                        borderLeft: '4px solid #10b981',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          color: '#059669',
                          marginBottom: '0.35rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <MapPin size={13} /> DESTINATION (DELIVERY)
                      </div>
                      <div style={{ fontWeight: 600, color: 'var(--ff-slate-800)', fontSize: '0.9rem' }}>
                        {delivery.destinationAddress}
                      </div>
                    </div>
                  </div>

                  {/* Customer Contact & Cargo Metadata */}
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '1.5rem',
                      fontSize: '0.875rem',
                      color: 'var(--ff-slate-600)',
                      marginBottom: '1.25rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <User size={15} style={{ color: 'var(--ff-slate-400)' }} />
                      <span>{delivery.customerName}</span>
                    </div>
                    {delivery.customerPhone && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Phone size={15} style={{ color: 'var(--ff-slate-400)' }} />
                        <a
                          href={`tel:${delivery.customerPhone}`}
                          style={{ color: 'var(--ff-primary)', textDecoration: 'none', fontWeight: 600 }}
                        >
                          {delivery.customerPhone}
                        </a>
                      </div>
                    )}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Package size={15} style={{ color: 'var(--ff-slate-400)' }} />
                      <span>{delivery.packageDescription} ({delivery.weight} kg)</span>
                    </div>
                    {delivery.expectedDeliveryDate && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Calendar size={15} style={{ color: 'var(--ff-slate-400)' }} />
                        <span>Due: {formatDate(delivery.expectedDeliveryDate)}</span>
                      </div>
                    )}
                  </div>

                  {/* Action Bar */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'flex-end',
                      gap: '0.75rem',
                      borderTop: '1px solid var(--ff-slate-100)',
                      paddingTop: '1rem',
                    }}
                  >
                    {canUpdate ? (
                      <button
                        type="button"
                        className="ff-btn ff-btn-primary"
                        onClick={() => openStatusModal(delivery)}
                      >
                        <Navigation size={14} />
                        Update Status / Location
                      </button>
                    ) : (
                      <span style={{ fontSize: '0.85rem', color: 'var(--ff-slate-400)', fontStyle: 'italic' }}>
                        No pending driver transitions for status {delivery.status}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Status Update Modal */}
        {selectedDelivery && (
          <Modal
            isOpen={true}
            onClose={() => !updating && setSelectedDelivery(null)}
            title={`Update Delivery #${selectedDelivery.trackingNumber}`}
          >
            <form onSubmit={handleStatusSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {modalError && <ErrorAlert message={modalError} />}

              <div>
                <label className="ff-form-label">
                  Current Status
                </label>
                <div style={{ fontWeight: 700, color: 'var(--ff-slate-800)', marginTop: '4px' }}>
                  {selectedDelivery.status.replace(/_/g, ' ')}
                </div>
              </div>

              <div>
                <label className="ff-form-label" htmlFor="driver-target-status">
                  New Status *
                </label>
                <select
                  id="driver-target-status"
                  required
                  value={targetStatus}
                  onChange={(e) => setTargetStatus(e.target.value)}
                  className="ff-form-select"
                >
                  {(PERMITTED_DRIVER_TRANSITIONS[selectedDelivery.status] || []).map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="ff-form-label" htmlFor="driver-location">
                  Current Location Text
                </label>
                <input
                  id="driver-location"
                  type="text"
                  placeholder="e.g. Ring Road Toll Plaza, Depot, or Customer Address"
                  value={locationText}
                  onChange={(e) => setLocationText(e.target.value)}
                  className="ff-form-input"
                />
              </div>

              {/* GPS Coordinates & Simulation */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <label className="ff-form-label" style={{ margin: 0 }}>
                    GPS Telemetry (Optional)
                  </label>
                  <button
                    type="button"
                    onClick={handleSimulateOrDetectLocation}
                    className="ff-btn ff-btn-secondary"
                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                  >
                    <Navigation size={12} />
                    Detect / Simulate GPS
                  </button>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="text"
                    placeholder="Latitude (e.g. 12.9716)"
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                    className="ff-form-input"
                    style={{ flex: 1 }}
                  />
                  <input
                    type="text"
                    placeholder="Longitude (e.g. 77.5946)"
                    value={longitude}
                    onChange={(e) => setLongitude(e.target.value)}
                    className="ff-form-input"
                    style={{ flex: 1 }}
                  />
                </div>
              </div>

              <div>
                <label className="ff-form-label" htmlFor="driver-remarks">
                  Delivery Remarks / Notes
                </label>
                <textarea
                  id="driver-remarks"
                  rows={2}
                  placeholder="e.g. Package inspected, recipient signed confirmation, etc."
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="ff-form-input"
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  className="ff-btn ff-btn-secondary"
                  disabled={updating}
                  onClick={() => setSelectedDelivery(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="ff-btn ff-btn-primary"
                >
                  {updating ? <LoadingSpinner label="" /> : 'Confirm Status Update'}
                </button>
              </div>
            </form>
          </Modal>
        )}
      </div>
    </div>
  );
}

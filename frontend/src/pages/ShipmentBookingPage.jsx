import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calculator, Calendar, DollarSign, MapPin, Package, Send, UserPlus, X } from 'lucide-react';
import { shipmentService } from '../services/shipmentService';
import { customerService } from '../services/customerService';
import { useAuth } from '../hooks/useAuth';
import { ErrorAlert } from '../components/ErrorAlert';
import { LoadingSpinner } from '../components/LoadingSpinner';

const SHIPMENT_TYPES = [
  { id: 'STANDARD', name: 'Standard Freight', base: '$25 + $1.5/kg' },
  { id: 'EXPRESS', name: 'Express Courier', base: '$50 + $3.0/kg' },
  { id: 'HEAVY_FREIGHT', name: 'Heavy Industrial Cargo', base: '$120 + $1.2/kg' },
  { id: 'FRAGILE', name: 'Fragile & Sensitive Goods', base: '$45 + $2.2/kg' },
  { id: 'COLD_CHAIN', name: 'Refrigerated Cold Chain', base: '$80 + $2.8/kg' },
];

export function ShipmentBookingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isStaff = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const [customers, setCustomers] = useState([]);
  const [formData, setFormData] = useState({
    customerId: '',
    pickupAddress: '',
    destinationAddress: '',
    packageDescription: '',
    weight: 15.0,
    shipmentType: 'STANDARD',
    expectedDeliveryDate: '',
  });

  const [estimatedCost, setEstimatedCost] = useState(null);
  const [costLoading, setCostLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Quick Customer Creation Modal State
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [newCustomer, setNewCustomer] = useState({
    customerName: '',
    email: '',
    phone: '',
    address: '',
  });
  const [creatingCustomer, setCreatingCustomer] = useState(false);
  const [customerModalError, setCustomerModalError] = useState('');

  const loadCustomers = () => {
    customerService.getCustomers({ size: 100 })
      .then((res) => {
        const list = res?.data?.content || res?.content || (Array.isArray(res?.data) ? res.data : []);
        setCustomers(list);
        if (list.length > 0) {
          setFormData((prev) => ({
            ...prev,
            customerId: prev.customerId ? prev.customerId : String(list[0].id),
          }));
        }
      })
      .catch((err) => {
        console.error('Failed to load customers:', err);
      });
  };

  useEffect(() => {
    if (isStaff) {
      loadCustomers();
    }
  }, [isStaff]);

  // Live estimate cost calculation
  useEffect(() => {
    if (formData.weight > 0) {
      setCostLoading(true);
      shipmentService
        .estimateCost(formData.shipmentType, formData.weight)
        .then((res) => {
          setEstimatedCost(res.data?.estimatedCost);
        })
        .catch(() => {})
        .finally(() => setCostLoading(false));
    }
  }, [formData.shipmentType, formData.weight]);

  const handleQuickCreateCustomer = async (e) => {
    e.preventDefault();
    setCustomerModalError('');
    setCreatingCustomer(true);
    try {
      const res = await customerService.createCustomer({
        customerName: newCustomer.customerName.trim(),
        email: newCustomer.email.trim(),
        phone: newCustomer.phone ? newCustomer.phone.trim() : undefined,
        address: newCustomer.address ? newCustomer.address.trim() : undefined,
      });
      const created = res.data;
      setCustomers((prev) => [created, ...prev]);
      setFormData((prev) => ({ ...prev, customerId: String(created.id) }));
      setShowCustomerModal(false);
      setNewCustomer({ customerName: '', email: '', phone: '', address: '' });
    } catch (err) {
      setCustomerModalError(err.message || 'Failed to create customer.');
    } finally {
      setCreatingCustomer(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (isStaff && (!formData.customerId || formData.customerId === '')) {
      setErrorMsg('Please select a Bill-To Customer or click "+ Quick Add Customer" to create one first.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        customerId: isStaff ? Number(formData.customerId) : undefined,
        weight: Number(formData.weight),
        expectedDeliveryDate: formData.expectedDeliveryDate || undefined,
      };
      const res = await shipmentService.bookShipment(payload);
      navigate(`/shipments/${res.data.id}`);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to submit shipment booking.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="ff-section">
      <div className="ff-container" style={{ maxWidth: '780px' }}>
        <div className="ff-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '1.5rem' }}>
            <div className="ff-card-icon" style={{ margin: 0 }}>
              <Package size={24} />
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: '1.6rem', fontWeight: 800 }}>Book Freight Consignment</h1>
              <p style={{ margin: 0, color: 'var(--ff-slate-500)', fontSize: '0.9rem' }}>
                Schedule commercial transport with automated cost calculation &amp; unique tracking
              </p>
            </div>
          </div>

          {errorMsg && (
            <div style={{ marginBottom: '1.25rem' }}>
              <ErrorAlert title="Booking Submission Error" message={errorMsg} />
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            {/* Staff Customer Selector */}
            {isStaff && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600, margin: 0 }}>
                    Bill-To Customer *
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowCustomerModal(true)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--ff-blue-600)',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      padding: 0,
                    }}
                  >
                    <UserPlus size={14} /> + Quick Add Customer
                  </button>
                </div>

                {customers.length === 0 ? (
                  <div
                    style={{
                      padding: '0.85rem 1rem',
                      background: '#FFFBEB',
                      border: '1px solid #FDE68A',
                      borderRadius: '8px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '0.875rem',
                      color: '#92400E',
                    }}
                  >
                    <span>No customer accounts registered in the system yet.</span>
                    <button
                      type="button"
                      onClick={() => setShowCustomerModal(true)}
                      style={{
                        padding: '0.35rem 0.75rem',
                        background: '#D97706',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontWeight: 600,
                        fontSize: '0.8rem',
                      }}
                    >
                      + Create Customer Now
                    </button>
                  </div>
                ) : (
                  <select
                    required
                    value={formData.customerId}
                    onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.65rem',
                      borderRadius: '8px',
                      border: '1px solid var(--ff-slate-200)',
                      backgroundColor: '#fff',
                      fontSize: '0.9rem',
                    }}
                  >
                    <option value="" disabled>-- Select a Customer --</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.customerName} ({c.email})
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}

            {/* Route Addresses */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  <MapPin size={15} color="var(--ff-blue-600)" />
                  Origin / Pickup Address *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Street, City, State, ZIP"
                  value={formData.pickupAddress}
                  onChange={(e) => setFormData({ ...formData, pickupAddress: e.target.value })}
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                />
              </div>

              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  <MapPin size={15} color="var(--ff-blue-600)" />
                  Destination / Delivery Address *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Street, City, State, ZIP"
                  value={formData.destinationAddress}
                  onChange={(e) => setFormData({ ...formData, destinationAddress: e.target.value })}
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                />
              </div>
            </div>

            {/* Package Description */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Cargo Description &amp; Contents *
              </label>
              <textarea
                required
                rows={3}
                placeholder="Describe package contents, packaging type, and handling instructions..."
                value={formData.packageDescription}
                onChange={(e) => setFormData({ ...formData, packageDescription: e.target.value })}
                style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)', fontFamily: 'inherit' }}
              />
            </div>

            {/* Weight & Type */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Shipment Category *
                </label>
                <select
                  value={formData.shipmentType}
                  onChange={(e) => setFormData({ ...formData, shipmentType: e.target.value })}
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                >
                  {SHIPMENT_TYPES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.base})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Total Weight (kg) *
                </label>
                <input
                  type="number"
                  min="0.1"
                  step="0.1"
                  required
                  value={formData.weight}
                  onChange={(e) => setFormData({ ...formData, weight: parseFloat(e.target.value) || 0 })}
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                />
              </div>

              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  <Calendar size={15} /> Expected By
                </label>
                <input
                  type="date"
                  value={formData.expectedDeliveryDate}
                  onChange={(e) => setFormData({ ...formData, expectedDeliveryDate: e.target.value })}
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                />
              </div>
            </div>

            {/* Cost Estimate Card */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1rem 1.25rem',
                backgroundColor: 'var(--ff-blue-50)',
                borderRadius: '10px',
                border: '1px solid #bfdbfe',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Calculator size={20} color="var(--ff-blue-700)" />
                <div>
                  <strong style={{ display: 'block', color: 'var(--ff-navy-900)' }}>Automated Shipping Cost</strong>
                  <span style={{ fontSize: '0.82rem', color: 'var(--ff-slate-500)' }}>
                    Calculated automatically from category rate &amp; cargo weight
                  </span>
                </div>
              </div>
              <div>
                {costLoading ? (
                  <LoadingSpinner label="Computing..." />
                ) : (
                  <span style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--ff-blue-700)' }}>
                    ${estimatedCost != null ? Number(estimatedCost).toFixed(2) : '—'}
                  </span>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="ff-btn ff-btn-primary"
              style={{ padding: '0.8rem 1.5rem', marginTop: '0.5rem' }}
            >
              {submitting ? <LoadingSpinner label="Submitting Booking..." /> : (
                <>
                  <Send size={18} /> Submit Shipment Booking
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Quick Add Customer Modal */}
      {showCustomerModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem',
          }}
        >
          <div
            style={{
              backgroundColor: '#fff',
              borderRadius: '12px',
              padding: '1.75rem',
              maxWidth: '500px',
              width: '100%',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <UserPlus size={20} color="var(--ff-blue-600)" />
                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700 }}>Quick Register Customer</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCustomerModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ff-slate-400)' }}
              >
                <X size={20} />
              </button>
            </div>

            {customerModalError && (
              <div style={{ marginBottom: '1rem' }}>
                <ErrorAlert message={customerModalError} />
              </div>
            )}

            <form onSubmit={handleQuickCreateCustomer} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Customer Name / Company *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Acme Corp or John Doe"
                  value={newCustomer.customerName}
                  onChange={(e) => setNewCustomer({ ...newCustomer, customerName: e.target.value })}
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  placeholder="billing@example.com"
                  value={newCustomer.email}
                  onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })}
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Phone Number
                </label>
                <input
                  type="tel"
                  placeholder="+1-555-0199"
                  value={newCustomer.phone}
                  onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Billing / Office Address
                </label>
                <input
                  type="text"
                  placeholder="123 Business Way, Suite 400"
                  value={newCustomer.address}
                  onChange={(e) => setNewCustomer({ ...newCustomer, address: e.target.value })}
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setShowCustomerModal(false)}
                  className="ff-btn ff-btn-secondary"
                  style={{ padding: '0.6rem 1rem' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingCustomer}
                  className="ff-btn ff-btn-primary"
                  style={{ padding: '0.6rem 1.25rem' }}
                >
                  {creatingCustomer ? <LoadingSpinner label="Saving..." /> : 'Save & Select'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

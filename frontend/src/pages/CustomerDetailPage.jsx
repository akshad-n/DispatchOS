import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Box, Building, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { customerService } from '../services/customerService';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorAlert } from '../components/ErrorAlert';
import { Modal } from '../components/Modal';
import { useAuth } from '../hooks/useAuth';
import { formatTimestamp } from '../utils/formatters';

export function CustomerDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const canManage = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Edit State
  const [editOpen, setEditOpen] = useState(false);
  const [editData, setEditData] = useState({});
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');

  const loadCustomer = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await customerService.getCustomerById(id);
      setCustomer(res.data);
      setEditData({
        customerName: res.data.customerName,
        email: res.data.email,
        phone: res.data.phone || '',
        address: res.data.address || '',
      });
    } catch (err) {
      setError(err.message || 'Failed to load customer details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadCustomer();
  }, [loadCustomer]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setEditError('');
    setEditLoading(true);
    try {
      const res = await customerService.updateCustomer(id, editData);
      setCustomer(res.data);
      setEditOpen(false);
    } catch (err) {
      setEditError(err.message || 'Failed to update customer');
    } finally {
      setEditLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="ff-container" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
        <LoadingSpinner label="Loading customer profile..." />
      </div>
    );
  }

  if (error || !customer) {
    return (
      <div className="ff-container" style={{ padding: '4rem 1.5rem' }}>
        <ErrorAlert title="Customer Record Not Found" message={error} onRetry={loadCustomer} />
        <div style={{ marginTop: '1rem' }}>
          <Link to="/customers" className="ff-btn ff-btn-outline">
            &larr; Back to Customers
          </Link>
        </div>
      </div>
    );
  }

  return (
    <section className="ff-section">
      <div className="ff-container" style={{ maxWidth: '840px' }}>
        <div style={{ marginBottom: '1.25rem' }}>
          <Link to="/customers" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--ff-blue-600)', fontSize: '0.9rem', fontWeight: 600 }}>
            <ArrowLeft size={16} /> Back to Customer Accounts
          </Link>
        </div>

        <div className="ff-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <div className="ff-card-icon" style={{ margin: 0 }}>
                <Building size={24} />
              </div>
              <div>
                <h1 style={{ margin: 0, fontSize: '1.6rem', fontWeight: 800 }}>
                  {customer.customerName}
                </h1>
                <span style={{ color: 'var(--ff-slate-500)', fontSize: '0.9rem' }}>
                  {customer.email}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <span className={`ff-pill ${customer.userId ? 'ff-pill-success' : 'ff-pill-warn'}`} style={{ fontSize: '0.88rem' }}>
                {customer.userId ? 'User Account Linked' : 'Direct Account'}
              </span>
              {canManage && (
                <button type="button" className="ff-btn ff-btn-primary" onClick={() => setEditOpen(true)}>
                  Edit Customer
                </button>
              )}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', padding: '1.25rem', backgroundColor: 'var(--ff-slate-50)', borderRadius: '10px' }}>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', display: 'block' }}>Email Address</span>
              <strong style={{ fontSize: '1rem' }}>{customer.email}</strong>
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', display: 'block' }}>Phone</span>
              <strong style={{ fontSize: '1rem' }}>{customer.phone || '—'}</strong>
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', display: 'block' }}>Registered On</span>
              <strong style={{ fontSize: '0.9rem' }}>{formatTimestamp(customer.createdAt)}</strong>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', display: 'block' }}>Street Address</span>
              <strong style={{ fontSize: '1rem' }}>{customer.address || 'No billing/shipping address recorded'}</strong>
            </div>
          </div>

          {/* Shipment Booking History Placeholder */}
          <div style={{ marginTop: '2rem', borderTop: '1px solid var(--ff-slate-200)', paddingTop: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <Box size={18} color="var(--ff-blue-600)" />
              <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Shipment Booking History</h3>
            </div>
            <p style={{ margin: 0, color: 'var(--ff-slate-500)', fontSize: '0.88rem' }}>
              Historical shipments, billing statuses, invoices, and delivery milestones for {customer.customerName} will be available in Phase 4 (Shipment Management) and Phase 6 (Invoicing).
            </p>
          </div>
        </div>

        {/* Edit Modal */}
        <Modal isOpen={editOpen} onClose={() => setEditOpen(false)} title={`Edit Customer: ${customer.customerName}`}>
          {editError && (
            <div style={{ marginBottom: '1rem' }}>
              <ErrorAlert message={editError} />
            </div>
          )}

          <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                Customer / Enterprise Name
              </label>
              <input
                type="text"
                required
                value={editData.customerName || ''}
                onChange={(e) => setEditData({ ...editData, customerName: e.target.value })}
                style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={editData.email || ''}
                  onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Phone
                </label>
                <input
                  type="tel"
                  value={editData.phone || ''}
                  onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                Street Address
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
                {editLoading ? 'Saving...' : 'Save Customer'}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </section>
  );
}

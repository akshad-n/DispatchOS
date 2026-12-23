import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Plus, Search, Users } from 'lucide-react';
import { customerService } from '../services/customerService';
import { DataTable } from '../components/DataTable';
import { Modal } from '../components/Modal';
import { ErrorAlert } from '../components/ErrorAlert';
import { useAuth } from '../hooks/useAuth';

export function CustomerListPage() {
  const { user } = useAuth();
  const canManage = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [formData, setFormData] = useState({
    customerName: '',
    email: '',
    phone: '',
    address: '',
  });

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await customerService.getCustomers({
        search: search.trim() || undefined,
        page,
        size: 10,
      });
      if (res.data) {
        setCustomers(res.data.content);
        setTotalPages(res.data.totalPages);
        setTotalElements(res.data.totalElements);
      }
    } catch (err) {
      setError(err.message || 'Failed to load customers');
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const handleCreateCustomer = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormLoading(true);
    try {
      await customerService.createCustomer(formData);
      setModalOpen(false);
      setFormData({
        customerName: '',
        email: '',
        phone: '',
        address: '',
      });
      loadCustomers();
    } catch (err) {
      setFormError(err.message || 'Failed to create customer');
    } finally {
      setFormLoading(false);
    }
  };

  const columns = [
    {
      header: 'Customer / Company',
      accessor: 'customerName',
      render: (c) => <strong>{c.customerName}</strong>,
    },
    { header: 'Email Address', accessor: 'email' },
    { header: 'Phone', accessor: 'phone' },
    {
      header: 'Address',
      accessor: 'address',
      render: (c) => c.address || '—',
    },
    {
      header: 'Account Type',
      render: (c) => (
        <span className={`ff-pill ${c.userId ? 'ff-pill-success' : 'ff-pill-warn'}`}>
          {c.userId ? 'Registered User' : 'Direct Account'}
        </span>
      ),
    },
    {
      header: 'Actions',
      render: (c) => (
        <Link
          to={`/customers/${c.id}`}
          className="ff-btn ff-btn-outline"
          style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}
        >
          <Eye size={14} /> Details
        </Link>
      ),
    },
  ];

  return (
    <section className="ff-section">
      <div className="ff-container">
        {/* Header */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            marginBottom: '1.75rem',
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 800 }}>Customer Accounts</h1>
            <p style={{ margin: 0, color: 'var(--ff-slate-500)', fontSize: '0.9rem' }}>
              Directory of registered enterprise and individual freight customers
            </p>
          </div>

          {canManage && (
            <button
              type="button"
              className="ff-btn ff-btn-primary"
              onClick={() => setModalOpen(true)}
            >
              <Plus size={16} /> Add Customer
            </button>
          )}
        </div>

        {error && (
          <div style={{ marginBottom: '1.25rem' }}>
            <ErrorAlert title="Error Loading Customers" message={error} onRetry={loadCustomers} />
          </div>
        )}

        {/* Filter Bar */}
        <div className="ff-card" style={{ marginBottom: '1.5rem', padding: '1rem' }}>
          <div style={{ position: 'relative' }}>
            <Search
              size={16}
              style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--ff-slate-500)' }}
            />
            <input
              type="text"
              placeholder="Search by customer name, email, or phone..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
              style={{
                width: '100%',
                padding: '0.6rem 0.75rem 0.6rem 2.3rem',
                borderRadius: '8px',
                border: '1px solid var(--ff-slate-200)',
                fontSize: '0.88rem',
              }}
            />
          </div>
        </div>

        {/* Data Table */}
        <div className="ff-card" style={{ padding: 0, overflow: 'hidden' }}>
          <DataTable
            columns={columns}
            data={customers}
            loading={loading}
            page={page}
            totalPages={totalPages}
            totalElements={totalElements}
            onPageChange={setPage}
            emptyMessage="No customer accounts found."
          />
        </div>

        {/* Add Customer Modal */}
        <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Register Customer Account">
          {formError && (
            <div style={{ marginBottom: '1rem' }}>
              <ErrorAlert message={formError} />
            </div>
          )}

          <form onSubmit={handleCreateCustomer} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                Customer / Enterprise Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Pacific Logistics Ltd"
                value={formData.customerName}
                onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  placeholder="contact@company.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Phone Number
                </label>
                <input
                  type="tel"
                  placeholder="+1-555-0155"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                Billing / Street Address
              </label>
              <input
                type="text"
                placeholder="Suite, Street, City, State"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button type="button" className="ff-btn ff-btn-outline" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" disabled={formLoading} className="ff-btn ff-btn-primary">
                {formLoading ? 'Creating...' : 'Create Customer'}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </section>
  );
}

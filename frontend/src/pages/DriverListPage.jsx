import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Filter, Plus, Search, UserCheck } from 'lucide-react';
import { driverService } from '../services/driverService';
import { DataTable } from '../components/DataTable';
import { Modal } from '../components/Modal';
import { ErrorAlert } from '../components/ErrorAlert';
import { useAuth } from '../hooks/useAuth';

const DRIVER_AVAILABILITY = ['AVAILABLE', 'ON_DUTY', 'ON_LEAVE', 'SUSPENDED'];

export function DriverListPage() {
  const { user } = useAuth();
  const canManage = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    licenceNumber: '',
    licenceExpiry: '',
    experienceYears: 2,
    address: '',
    availabilityStatus: 'AVAILABLE',
  });

  const loadDrivers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await driverService.getDrivers({
        search: search.trim() || undefined,
        availability: availabilityFilter || undefined,
        page,
        size: 10,
      });
      if (res.data) {
        setDrivers(res.data.content);
        setTotalPages(res.data.totalPages);
        setTotalElements(res.data.totalElements);
      }
    } catch (err) {
      setError(err.message || 'Failed to load drivers');
    } finally {
      setLoading(false);
    }
  }, [search, availabilityFilter, page]);

  useEffect(() => {
    loadDrivers();
  }, [loadDrivers]);

  const handleRegisterDriver = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormLoading(true);
    try {
      await driverService.registerDriver(formData);
      setModalOpen(false);
      setFormData({
        fullName: '',
        email: '',
        password: '',
        phone: '',
        licenceNumber: '',
        licenceExpiry: '',
        experienceYears: 2,
        address: '',
        availabilityStatus: 'AVAILABLE',
      });
      loadDrivers();
    } catch (err) {
      setFormError(err.message || 'Failed to register driver');
    } finally {
      setFormLoading(false);
    }
  };

  const columns = [
    {
      header: 'Driver Name',
      accessor: 'fullName',
      render: (d) => <strong>{d.fullName || '—'}</strong>,
    },
    { header: 'Email', accessor: 'email' },
    { header: 'Phone', accessor: 'phone' },
    {
      header: 'Licence No.',
      accessor: 'licenceNumber',
      render: (d) => <code>{d.licenceNumber}</code>,
    },
    {
      header: 'Experience',
      accessor: 'experienceYears',
      render: (d) => `${d.experienceYears} yrs`,
    },
    {
      header: 'Licence Expiry',
      accessor: 'licenceExpiry',
      render: (d) => {
        const isExpiringSoon = new Date(d.licenceExpiry) < new Date(Date.now() + 30 * 86400000);
        return (
          <span style={{ color: isExpiringSoon ? 'var(--ff-error-text)' : 'inherit', fontWeight: isExpiringSoon ? 600 : 400 }}>
            {d.licenceExpiry}
          </span>
        );
      },
    },
    {
      header: 'Availability',
      accessor: 'availabilityStatus',
      render: (d) => {
        const cls =
          d.availabilityStatus === 'AVAILABLE'
            ? 'ff-pill-success'
            : d.availabilityStatus === 'ON_DUTY'
            ? 'ff-pill-warn'
            : 'ff-pill-error';
        return <span className={`ff-pill ${cls}`}>{d.availabilityStatus}</span>;
      },
    },
    {
      header: 'Actions',
      render: (d) => (
        <Link
          to={`/drivers/${d.id}`}
          className="ff-btn ff-btn-outline"
          style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}
        >
          <Eye size={14} /> Profile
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
            <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 800 }}>Driver Roster</h1>
            <p style={{ margin: 0, color: 'var(--ff-slate-500)', fontSize: '0.9rem' }}>
              Licensed fleet drivers, availability statuses, and licence compliance tracking
            </p>
          </div>

          {canManage && (
            <button
              type="button"
              className="ff-btn ff-btn-primary"
              onClick={() => setModalOpen(true)}
            >
              <Plus size={16} /> Register Driver
            </button>
          )}
        </div>

        {error && (
          <div style={{ marginBottom: '1.25rem' }}>
            <ErrorAlert title="Error Loading Drivers" message={error} onRetry={loadDrivers} />
          </div>
        )}

        {/* Filter Bar */}
        <div
          className="ff-card"
          style={{
            marginBottom: '1.5rem',
            padding: '1rem',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.75rem',
            alignItems: 'center',
          }}
        >
          <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
            <Search
              size={16}
              style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--ff-slate-500)' }}
            />
            <input
              type="text"
              placeholder="Search by driver name, email, or licence..."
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

          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <Filter size={16} color="var(--ff-slate-500)" />
            <select
              value={availabilityFilter}
              onChange={(e) => {
                setAvailabilityFilter(e.target.value);
                setPage(0);
              }}
              style={{
                padding: '0.6rem 0.75rem',
                borderRadius: '8px',
                border: '1px solid var(--ff-slate-200)',
                fontSize: '0.88rem',
              }}
            >
              <option value="">All Availabilities</option>
              {DRIVER_AVAILABILITY.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Data Table */}
        <div className="ff-card" style={{ padding: 0, overflow: 'hidden' }}>
          <DataTable
            columns={columns}
            data={drivers}
            loading={loading}
            page={page}
            totalPages={totalPages}
            totalElements={totalElements}
            onPageChange={setPage}
            emptyMessage="No drivers found matching your search."
          />
        </div>

        {/* Register Driver Modal */}
        <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Register Professional Driver Profile">
          {formError && (
            <div style={{ marginBottom: '1rem' }}>
              <ErrorAlert message={formError} />
            </div>
          )}

          <form onSubmit={handleRegisterDriver} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alex Rivera"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  placeholder="driver@company.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Phone Number
                </label>
                <input
                  type="tel"
                  placeholder="+1-555-0888"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Initial Password
                </label>
                <input
                  type="password"
                  placeholder="Defaults to Driver@FleetFlow2026"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Licence Number *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. DL-882910-X"
                  value={formData.licenceNumber}
                  onChange={(e) => setFormData({ ...formData, licenceNumber: e.target.value })}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Licence Expiry *
                </label>
                <input
                  type="date"
                  required
                  value={formData.licenceExpiry}
                  onChange={(e) => setFormData({ ...formData, licenceExpiry: e.target.value })}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Experience (Years) *
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={formData.experienceYears}
                  onChange={(e) => setFormData({ ...formData, experienceYears: parseInt(e.target.value, 10) || 0 })}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--ff-slate-200)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Availability Status
                </label>
                <select
                  value={formData.availabilityStatus}
                  onChange={(e) => setFormData({ ...formData, availabilityStatus: e.target.value })}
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
                Residential / Base Address
              </label>
              <input
                type="text"
                placeholder="City, State, Zip"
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
                {formLoading ? 'Registering...' : 'Register Driver'}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </section>
  );
}

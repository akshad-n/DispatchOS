import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Filter, Plus, Power, Search, Truck } from 'lucide-react';
import { vehicleService } from '../services/vehicleService';
import { DataTable } from '../components/DataTable';
import { Modal } from '../components/Modal';
import { ErrorAlert } from '../components/ErrorAlert';
import { useAuth } from '../hooks/useAuth';

const VEHICLE_TYPES = ['TRUCK', 'VAN', 'TRAILER', 'PICKUP', 'CONTAINER'];
const FUEL_TYPES = ['DIESEL', 'PETROL', 'ELECTRIC', 'HYBRID', 'CNG'];
const VEHICLE_STATUSES = ['AVAILABLE', 'ON_TRIP', 'MAINTENANCE', 'INACTIVE'];

export function VehicleListPage() {
  const { user } = useAuth();
  const canManage = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [formData, setFormData] = useState({
    registrationNumber: '',
    vehicleType: 'TRUCK',
    model: '',
    capacity: 5000,
    fuelType: 'DIESEL',
    insuranceExpiry: '',
    registrationDate: '',
    odometerReading: 0,
    status: 'AVAILABLE',
  });

  const loadVehicles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await vehicleService.getVehicles({
        search: search.trim() || undefined,
        type: typeFilter || undefined,
        status: statusFilter || undefined,
        page,
        size: 10,
      });
      if (res.data) {
        setVehicles(res.data.content);
        setTotalPages(res.data.totalPages);
        setTotalElements(res.data.totalElements);
      }
    } catch (err) {
      setError(err.message || 'Failed to load vehicles');
    } finally {
      setLoading(false);
    }
  }, [search, typeFilter, statusFilter, page]);

  useEffect(() => {
    loadVehicles();
  }, [loadVehicles]);

  const handleCreateVehicle = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormLoading(true);
    try {
      await vehicleService.createVehicle(formData);
      setModalOpen(false);
      setFormData({
        registrationNumber: '',
        vehicleType: 'TRUCK',
        model: '',
        capacity: 5000,
        fuelType: 'DIESEL',
        insuranceExpiry: '',
        registrationDate: '',
        odometerReading: 0,
        status: 'AVAILABLE',
      });
      loadVehicles();
    } catch (err) {
      setFormError(err.message || 'Failed to create vehicle');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeactivate = async (id) => {
    if (!window.confirm('Are you sure you want to mark this vehicle as INACTIVE?')) return;
    try {
      await vehicleService.deactivateVehicle(id);
      loadVehicles();
    } catch (err) {
      alert(err.message || 'Failed to update vehicle');
    }
  };

  const columns = [
    {
      header: 'Reg Number',
      accessor: 'registrationNumber',
      render: (v) => <strong>{v.registrationNumber}</strong>,
    },
    { header: 'Model', accessor: 'model' },
    {
      header: 'Type',
      accessor: 'vehicleType',
      render: (v) => <span className="ff-pill ff-pill-warn">{v.vehicleType}</span>,
    },
    {
      header: 'Capacity',
      accessor: 'capacity',
      render: (v) => `${v.capacity} kg`,
    },
    { header: 'Fuel', accessor: 'fuelType' },
    {
      header: 'Status',
      accessor: 'status',
      render: (v) => {
        const cls =
          v.status === 'AVAILABLE'
            ? 'ff-pill-success'
            : v.status === 'MAINTENANCE'
            ? 'ff-pill-warn'
            : 'ff-pill-error';
        return <span className={`ff-pill ${cls}`}>{v.status}</span>;
      },
    },
    {
      header: 'Actions',
      render: (v) => (
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <Link
            to={`/vehicles/${v.id}`}
            className="ff-btn ff-btn-outline"
            style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}
          >
            <Eye size={14} /> View
          </Link>
          {canManage && v.status !== 'INACTIVE' && (
            <button
              type="button"
              className="ff-btn ff-btn-outline"
              style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem', color: 'var(--ff-error-text)' }}
              onClick={() => handleDeactivate(v.id)}
              title="Deactivate"
            >
              <Power size={14} />
            </button>
          )}
        </div>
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
            <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 800 }}>Fleet &amp; Vehicles</h1>
            <p style={{ margin: 0, color: 'var(--ff-slate-500)', fontSize: '0.9rem' }}>
              Manage commercial transport vehicles, cargo capacities, and operational statuses
            </p>
          </div>

          {canManage && (
            <button
              type="button"
              className="ff-btn ff-btn-primary"
              onClick={() => setModalOpen(true)}
            >
              <Plus size={16} /> Add Vehicle
            </button>
          )}
        </div>

        {error && (
          <div style={{ marginBottom: '1.25rem' }}>
            <ErrorAlert title="Error Loading Vehicles" message={error} onRetry={loadVehicles} />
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
              placeholder="Search by reg number or model..."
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
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPage(0);
              }}
              style={{
                padding: '0.6rem 0.75rem',
                borderRadius: '8px',
                border: '1px solid var(--ff-slate-200)',
                fontSize: '0.88rem',
              }}
            >
              <option value="">All Vehicle Types</option>
              {VEHICLE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(0);
              }}
              style={{
                padding: '0.6rem 0.75rem',
                borderRadius: '8px',
                border: '1px solid var(--ff-slate-200)',
                fontSize: '0.88rem',
              }}
            >
              <option value="">All Statuses</option>
              {VEHICLE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Data Table */}
        <div className="ff-card" style={{ padding: 0, overflow: 'hidden' }}>
          <DataTable
            columns={columns}
            data={vehicles}
            loading={loading}
            page={page}
            totalPages={totalPages}
            totalElements={totalElements}
            onPageChange={setPage}
            emptyMessage="No vehicles matching your query."
          />
        </div>

        {/* Add Vehicle Modal */}
        <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Register New Fleet Vehicle">
          {formError && (
            <div style={{ marginBottom: '1rem' }}>
              <ErrorAlert message={formError} />
            </div>
          )}

          <form onSubmit={handleCreateVehicle} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Registration Number *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. TRK-1002"
                  value={formData.registrationNumber}
                  onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.6rem',
                    borderRadius: '8px',
                    border: '1px solid var(--ff-slate-200)',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Model *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Volvo FH16"
                  value={formData.model}
                  onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.6rem',
                    borderRadius: '8px',
                    border: '1px solid var(--ff-slate-200)',
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Vehicle Type *
                </label>
                <select
                  value={formData.vehicleType}
                  onChange={(e) => setFormData({ ...formData, vehicleType: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.6rem',
                    borderRadius: '8px',
                    border: '1px solid var(--ff-slate-200)',
                  }}
                >
                  {VEHICLE_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Capacity (kg) *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  step="0.1"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: parseFloat(e.target.value) || 0 })}
                  style={{
                    width: '100%',
                    padding: '0.6rem',
                    borderRadius: '8px',
                    border: '1px solid var(--ff-slate-200)',
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Fuel Type *
                </label>
                <select
                  value={formData.fuelType}
                  onChange={(e) => setFormData({ ...formData, fuelType: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.6rem',
                    borderRadius: '8px',
                    border: '1px solid var(--ff-slate-200)',
                  }}
                >
                  {FUEL_TYPES.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Odometer Reading (km)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={formData.odometerReading}
                  onChange={(e) => setFormData({ ...formData, odometerReading: parseFloat(e.target.value) || 0 })}
                  style={{
                    width: '100%',
                    padding: '0.6rem',
                    borderRadius: '8px',
                    border: '1px solid var(--ff-slate-200)',
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Registration Date *
                </label>
                <input
                  type="date"
                  required
                  value={formData.registrationDate}
                  onChange={(e) => setFormData({ ...formData, registrationDate: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.6rem',
                    borderRadius: '8px',
                    border: '1px solid var(--ff-slate-200)',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Insurance Expiry *
                </label>
                <input
                  type="date"
                  required
                  value={formData.insuranceExpiry}
                  onChange={(e) => setFormData({ ...formData, insuranceExpiry: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.6rem',
                    borderRadius: '8px',
                    border: '1px solid var(--ff-slate-200)',
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button
                type="button"
                className="ff-btn ff-btn-outline"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={formLoading}
                className="ff-btn ff-btn-primary"
              >
                {formLoading ? 'Saving...' : 'Save Vehicle'}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </section>
  );
}

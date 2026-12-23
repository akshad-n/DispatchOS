import { useState, useEffect, useCallback } from 'react';
import {
  Wrench,
  Plus,
  Truck,
  Calendar,
  DollarSign,
  CheckCircle2,
  Clock,
  AlertTriangle,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { maintenanceService } from '../services/maintenanceService';
import { vehicleService } from '../services/vehicleService';
import { DataTable } from '../components/DataTable';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { SkeletonTable } from '../components/Skeleton';
import { useToast } from '../hooks/useToast';
import { formatDate } from '../utils/formatters';

const SERVICE_TYPES = [
  'Regular 10k Oil & Filter Change',
  'Brake Pads & Rotor Replacement',
  'Tire Rotation & Wheel Alignment',
  'Transmission Flush & Inspection',
  'Engine Tune-up & Diagnostic',
  'Electrical & Battery Service',
  'Comprehensive DOT Safety Inspection',
  'Refrigeration Unit Calibration',
];

const STATUS_OPTIONS = ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];

export function MaintenancePage() {
  const toast = useToast();
  const [records, setRecords] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [vehicleFilter, setVehicleFilter] = useState('');
  const [upcomingAlerts, setUpcomingAlerts] = useState([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    vehicleId: '',
    serviceType: SERVICE_TYPES[0],
    cost: '250.00',
    scheduledDate: new Date().toISOString().split('T')[0],
    nextServiceDate: new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0],
    status: 'SCHEDULED',
    description: '',
    notes: '',
    performedBy: 'Fleet Central Workshop',
  });

  // Delete Confirm Dialog
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(
    async (page = 0) => {
      setLoading(true);
      try {
        const [maintRes, vehRes, upcomingRes] = await Promise.all([
          maintenanceService.getMaintenanceRecords({
            vehicleId: vehicleFilter || undefined,
            status: statusFilter || undefined,
            page,
            size: 10,
          }),
          vehicleService.getVehicles({ size: 100 }),
          maintenanceService.getUpcomingMaintenance(30),
        ]);

        setRecords(maintRes.data.content || []);
        setTotalElements(maintRes.data.totalElements || 0);
        setTotalPages(maintRes.data.totalPages || 1);
        setCurrentPage(maintRes.data.number || 0);
        setVehicles(vehRes.data.content || []);
        setUpcomingAlerts(upcomingRes.data || []);
      } catch (err) {
        toast.error(err.response?.data?.message || err.message || 'Failed to load maintenance records');
      } finally {
        setLoading(false);
      }
    },
    [statusFilter, vehicleFilter, toast]
  );

  useEffect(() => {
    loadData(0);
  }, [loadData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.vehicleId) {
      toast.warn('Please select a vehicle');
      return;
    }

    setSaving(true);
    try {
      await maintenanceService.scheduleMaintenance({
        ...formData,
        vehicleId: Number(formData.vehicleId),
        cost: parseFloat(formData.cost) || 0,
      });
      toast.success('Maintenance scheduled successfully');
      setModalOpen(false);
      setFormData({
        vehicleId: '',
        serviceType: SERVICE_TYPES[0],
        cost: '250.00',
        scheduledDate: new Date().toISOString().split('T')[0],
        status: 'SCHEDULED',
        notes: '',
        performedBy: 'Fleet Central Workshop',
      });
      loadData(0);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to save maintenance');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatusChange = async (record, newStatus) => {
    try {
      await maintenanceService.updateMaintenance(record.id, {
        vehicleId: record.vehicleId,
        serviceType: record.serviceType,
        cost: record.cost,
        scheduledDate: record.scheduledDate,
        completedDate: newStatus === 'COMPLETED' ? new Date().toISOString().split('T')[0] : record.completedDate,
        status: newStatus,
        notes: record.notes,
        performedBy: record.performedBy,
      });
      toast.success(`Service status updated to ${newStatus}`);
      loadData(currentPage);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to update status');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await maintenanceService.deleteMaintenance(deleteTarget.id);
      toast.success('Maintenance record deleted');
      setDeleteTarget(null);
      loadData(currentPage);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      header: 'Vehicle',
      accessor: 'vehicleRegistrationNumber',
      cell: (row) => (
        <div>
          <div style={{ fontWeight: 700, color: 'var(--ff-slate-900)' }}>{row.vehicleRegistrationNumber}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)' }}>{row.vehicleModel}</div>
        </div>
      ),
    },
    {
      header: 'Service Type',
      accessor: 'serviceType',
      cell: (row) => (
        <div>
          <div style={{ fontWeight: 600 }}>{row.serviceType}</div>
          {row.performedBy && (
            <div style={{ fontSize: '0.75rem', color: 'var(--ff-slate-500)' }}>By: {row.performedBy}</div>
          )}
        </div>
      ),
    },
    {
      header: 'Cost',
      accessor: 'cost',
      cell: (row) => (
        <span style={{ fontWeight: 700, color: '#0369a1' }}>
          ${Number(row.cost || 0).toFixed(2)}
        </span>
      ),
    },
    {
      header: 'Scheduled Date',
      accessor: 'scheduledDate',
      cell: (row) => formatDate(row.scheduledDate),
    },
    {
      header: 'Next Service Due',
      accessor: 'nextServiceDate',
      cell: (row) =>
        row.nextServiceDate ? (
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#b45309' }}>
            {formatDate(row.nextServiceDate)}
          </span>
        ) : (
          <span style={{ color: '#94a3b8' }}>-</span>
        ),
    },
    {
      header: 'Status',
      accessor: 'status',
      cell: (row) => {
        let pill = 'ff-pill-primary';
        if (row.status === 'COMPLETED') pill = 'ff-pill-success';
        if (row.status === 'IN_PROGRESS') pill = 'ff-pill-warn';
        if (row.status === 'CANCELLED') pill = 'ff-pill-secondary';
        return <span className={`ff-pill ${pill}`} style={{ fontWeight: 700 }}>{row.status}</span>;
      },
    },
    {
      header: 'Quick Action',
      cell: (row) => (
        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
          {row.status === 'SCHEDULED' && (
            <button
              type="button"
              onClick={() => handleQuickStatusChange(row, 'IN_PROGRESS')}
              className="ff-btn ff-btn-outline"
              style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
            >
              Start Service
            </button>
          )}
          {row.status === 'IN_PROGRESS' && (
            <button
              type="button"
              onClick={() => handleQuickStatusChange(row, 'COMPLETED')}
              className="ff-btn ff-btn-primary"
              style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', backgroundColor: '#10b981' }}
            >
              Complete
            </button>
          )}
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="ff-btn ff-btn-secondary"
            style={{ padding: '0.25rem 0.4rem', color: '#ef4444' }}
            title="Delete Record"
          >
            <Trash2 size={13} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, margin: 0 }}>Fleet Maintenance &amp; Servicing</h1>
          <p style={{ margin: '0.25rem 0 0 0', color: 'var(--ff-slate-500)', fontSize: '0.9rem' }}>
            Schedule inspections, monitor maintenance downtimes, and track vehicle repair costs.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="ff-btn ff-btn-primary"
        >
          <Plus size={16} /> Schedule Maintenance
        </button>
      </div>

      {/* Upcoming Maintenance Alert Banner */}
      {upcomingAlerts.length > 0 && (
        <div
          style={{
            padding: '0.875rem 1.25rem',
            borderRadius: '0.5rem',
            background: '#fffbeb',
            border: '1px solid #fde68a',
            marginBottom: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
          }}
        >
          <AlertTriangle size={20} style={{ color: '#d97706', flexShrink: 0 }} />
          <div>
            <strong style={{ color: '#92400e' }}>Upcoming Maintenance Alert:</strong>
            <span style={{ color: '#b45309', marginLeft: '0.5rem' }}>
              {upcomingAlerts.length} vehicle maintenance {upcomingAlerts.length === 1 ? 'task is' : 'tasks are'} scheduled or due for service within the next 30 days.
            </span>
          </div>
        </div>
      )}

      {/* Filter Card */}
      <div className="ff-card" style={{ padding: '1rem', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="ff-form-select"
            style={{ width: '180px' }}
          >
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            value={vehicleFilter}
            onChange={(e) => setVehicleFilter(e.target.value)}
            className="ff-form-select"
            style={{ width: '200px' }}
          >
            <option value="">All Vehicles</option>
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.registrationNumber} ({v.model})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => loadData(currentPage)}
            className="ff-btn ff-btn-secondary"
          >
            <RefreshCw size={14} className={loading ? 'ff-spin' : ''} /> Refresh
          </button>
        </div>
      </div>

      {/* Data Table */}
      {loading ? (
        <SkeletonTable rows={5} cols={5} />
      ) : (
        <DataTable
          columns={columns}
          data={records}
          currentPage={currentPage}
          totalPages={totalPages}
          totalElements={totalElements}
          onPageChange={(p) => loadData(p)}
          emptyMessage="No maintenance service records found."
        />
      )}

      {/* Schedule Maintenance Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title="Schedule Vehicle Maintenance"
      >
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label className="ff-form-label" htmlFor="maint-vehicle">
              Target Commercial Vehicle *
            </label>
            <select
              id="maint-vehicle"
              required
              value={formData.vehicleId}
              onChange={(e) => setFormData({ ...formData, vehicleId: e.target.value })}
              className="ff-form-select"
            >
              <option value="">Select vehicle...</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.registrationNumber} ({v.model} - Status: {v.status})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="ff-form-label" htmlFor="maint-service">
              Service / Inspection Type *
            </label>
            <select
              id="maint-service"
              required
              value={formData.serviceType}
              onChange={(e) => setFormData({ ...formData, serviceType: e.target.value })}
              className="ff-form-select"
            >
              {SERVICE_TYPES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label className="ff-form-label" htmlFor="maint-cost">
                Estimated Cost ($) *
              </label>
              <input
                id="maint-cost"
                type="number"
                step="0.01"
                min="0"
                required
                value={formData.cost}
                onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                className="ff-form-input"
              />
            </div>
            <div>
              <label className="ff-form-label" htmlFor="maint-date">
                Scheduled Date *
              </label>
              <input
                id="maint-date"
                type="date"
                required
                value={formData.scheduledDate}
                onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                className="ff-form-input"
              />
            </div>
          </div>

          <div>
            <label className="ff-form-label" htmlFor="maint-next-date">
              Next Service Due Date
            </label>
            <input
              id="maint-next-date"
              type="date"
              value={formData.nextServiceDate}
              onChange={(e) => setFormData({ ...formData, nextServiceDate: e.target.value })}
              className="ff-form-input"
            />
          </div>

          <div>
            <label className="ff-form-label" htmlFor="maint-technician">
              Service Provider / Workshop
            </label>
            <input
              id="maint-technician"
              type="text"
              placeholder="e.g. Metro Fleet Service Center"
              value={formData.performedBy}
              onChange={(e) => setFormData({ ...formData, performedBy: e.target.value })}
              className="ff-form-input"
            />
          </div>

          <div>
            <label className="ff-form-label" htmlFor="maint-notes">
              Inspection Notes / Diagnostic Details
            </label>
            <textarea
              id="maint-notes"
              rows={2}
              placeholder="e.g. Replace front brake pads, rotate all 6 tires, inspect suspension bushings..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="ff-form-input"
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button
              type="button"
              disabled={saving}
              onClick={() => setModalOpen(false)}
              className="ff-btn ff-btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="ff-btn ff-btn-primary"
            >
              {saving ? 'Scheduling...' : 'Save Maintenance Schedule'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Dialog */}
      {deleteTarget && (
        <ConfirmDialog
          isOpen={true}
          onClose={() => !deleting && setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
          title="Delete Maintenance Record"
          message={`Are you sure you want to delete maintenance record #${deleteTarget.id} for vehicle ${deleteTarget.vehicleRegistrationNumber}?`}
          confirmLabel="Delete Record"
          isDanger={true}
          loading={deleting}
        />
      )}
    </div>
  );
}

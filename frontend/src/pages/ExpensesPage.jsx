import { useState, useEffect, useCallback } from 'react';
import {
  DollarSign,
  Plus,
  Truck,
  User,
  Calendar,
  CheckCircle2,
  XCircle,
  FileText,
  Filter,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { expenseService } from '../services/expenseService';
import { vehicleService } from '../services/vehicleService';
import { driverService } from '../services/driverService';
import { DataTable } from '../components/DataTable';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { SkeletonTable } from '../components/Skeleton';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { formatDate } from '../utils/formatters';

const CATEGORIES = ['FUEL', 'TOLL', 'MAINTENANCE', 'INSURANCE', 'PARKING', 'DRIVER_EXPENSES', 'OTHER'];
const STATUSES = ['PENDING', 'APPROVED', 'REJECTED'];

export function ExpensesPage() {
  const { user } = useAuth();
  const isStaff = user?.role === 'ADMIN' || user?.role === 'MANAGER';
  const toast = useToast();

  const [expenses, setExpenses] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [vehicleFilter, setVehicleFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    vehicleId: '',
    driverId: '',
    category: 'FUEL',
    amount: '',
    expenseDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'CORPORATE_CARD',
    receiptNumber: '',
    notes: '',
  });

  // Delete State
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(
    async (page = 0) => {
      setLoading(true);
      try {
        const [expRes, vehRes, drvRes] = await Promise.all([
          expenseService.getExpenses({
            vehicleId: vehicleFilter || undefined,
            category: categoryFilter || undefined,
            status: statusFilter || undefined,
            page,
            size: 10,
          }),
          vehicleService.getVehicles({ size: 100 }),
          isStaff ? driverService.getDrivers({ size: 100 }) : Promise.resolve({ data: { content: [] } }),
        ]);

        setExpenses(expRes.data.content || []);
        setTotalElements(expRes.data.totalElements || 0);
        setTotalPages(expRes.data.totalPages || 1);
        setCurrentPage(expRes.data.number || 0);
        setVehicles(vehRes.data.content || []);
        setDrivers(drvRes.data.content || []);
      } catch (err) {
        toast.error(err.response?.data?.message || err.message || 'Failed to load expenses');
      } finally {
        setLoading(false);
      }
    },
    [categoryFilter, statusFilter, vehicleFilter, isStaff, toast]
  );

  useEffect(() => {
    loadData(0);
  }, [loadData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      toast.warn('Please enter a valid expense amount');
      return;
    }

    setSaving(true);
    try {
      await expenseService.logExpense({
        ...formData,
        vehicleId: formData.vehicleId ? Number(formData.vehicleId) : undefined,
        driverId: formData.driverId ? Number(formData.driverId) : undefined,
        amount: parseFloat(formData.amount),
      });
      toast.success('Operating expense logged successfully');
      setModalOpen(false);
      setFormData({
        vehicleId: '',
        driverId: '',
        category: 'FUEL',
        amount: '',
        expenseDate: new Date().toISOString().split('T')[0],
        paymentMethod: 'CORPORATE_CARD',
        receiptNumber: '',
        notes: '',
      });
      loadData(0);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to log expense');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateStatus = async (expenseId, newStatus) => {
    try {
      await expenseService.updateExpenseStatus(expenseId, newStatus);
      toast.success(`Expense #${expenseId} status set to ${newStatus}`);
      loadData(currentPage);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Status update failed');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await expenseService.deleteExpense(deleteTarget.id);
      toast.success('Expense record deleted');
      setDeleteTarget(null);
      loadData(currentPage);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to delete expense');
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      header: 'Date',
      accessor: 'expenseDate',
      cell: (row) => formatDate(row.expenseDate),
    },
    {
      header: 'Category',
      accessor: 'category',
      cell: (row) => {
        let pill = 'ff-pill-primary';
        if (row.category === 'FUEL') pill = 'ff-pill-warn';
        if (row.category === 'MAINTENANCE') pill = 'ff-pill-danger';
        if (row.category === 'TOLL') pill = 'ff-pill-secondary';
        return <span className={`ff-pill ${pill}`} style={{ fontWeight: 700 }}>{row.category}</span>;
      },
    },
    {
      header: 'Amount',
      accessor: 'amount',
      cell: (row) => (
        <span style={{ fontWeight: 800, fontSize: '0.95rem', color: '#0f172a' }}>
          ${Number(row.amount || 0).toFixed(2)}
        </span>
      ),
    },
    {
      header: 'Vehicle / Driver',
      cell: (row) => (
        <div style={{ fontSize: '0.85rem' }}>
          <div style={{ fontWeight: 600 }}>{row.vehicleRegistrationNumber || 'Fleet General'}</div>
          {row.driverName && (
            <div style={{ color: 'var(--ff-slate-500)', fontSize: '0.75rem' }}>Driver: {row.driverName}</div>
          )}
        </div>
      ),
    },
    {
      header: 'Payment / Receipt',
      cell: (row) => (
        <div style={{ fontSize: '0.8rem', color: 'var(--ff-slate-600)' }}>
          <div>{row.paymentMethod?.replace(/_/g, ' ')}</div>
          {row.receiptNumber && <code>Ref: {row.receiptNumber}</code>}
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: 'status',
      cell: (row) => {
        let pill = 'ff-pill-secondary';
        if (row.status === 'APPROVED') pill = 'ff-pill-success';
        if (row.status === 'REJECTED') pill = 'ff-pill-danger';
        return <span className={`ff-pill ${pill}`} style={{ fontWeight: 700 }}>{row.status}</span>;
      },
    },
    {
      header: 'Actions',
      cell: (row) => (
        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
          {isStaff && row.status === 'PENDING' && (
            <>
              <button
                type="button"
                onClick={() => handleUpdateStatus(row.id, 'APPROVED')}
                className="ff-btn ff-btn-outline"
                style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem', color: '#10b981' }}
              >
                Approve
              </button>
              <button
                type="button"
                onClick={() => handleUpdateStatus(row.id, 'REJECTED')}
                className="ff-btn ff-btn-outline"
                style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem', color: '#ef4444' }}
              >
                Reject
              </button>
            </>
          )}
          {user?.role === 'ADMIN' && (
            <button
              type="button"
              onClick={() => setDeleteTarget(row)}
              className="ff-btn ff-btn-secondary"
              style={{ padding: '0.2rem 0.4rem', color: '#ef4444' }}
              title="Delete Expense"
            >
              <Trash2 size={13} />
            </button>
          )}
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
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, margin: 0 }}>Logistics Operating Expenses</h1>
          <p style={{ margin: '0.25rem 0 0 0', color: 'var(--ff-slate-500)', fontSize: '0.9rem' }}>
            Record fuel receipts, road tolls, maintenance outlays, and driver per diems.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="ff-btn ff-btn-primary"
        >
          <Plus size={16} /> Log Expense
        </button>
      </div>

      {/* Filter Bar */}
      <div className="ff-card" style={{ padding: '1rem', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="ff-form-select"
            style={{ width: '160px' }}
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="ff-form-select"
            style={{ width: '160px' }}
          >
            <option value="">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={vehicleFilter}
            onChange={(e) => setVehicleFilter(e.target.value)}
            className="ff-form-select"
            style={{ width: '180px' }}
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
        <SkeletonTable rows={5} cols={6} />
      ) : (
        <DataTable
          columns={columns}
          data={expenses}
          currentPage={currentPage}
          totalPages={totalPages}
          totalElements={totalElements}
          onPageChange={(p) => loadData(p)}
          emptyMessage="No operational expense records found."
        />
      )}

      {/* Log Expense Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title="Log Operating Expense"
      >
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label className="ff-form-label" htmlFor="exp-category">
                Expense Category *
              </label>
              <select
                id="exp-category"
                required
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="ff-form-select"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="ff-form-label" htmlFor="exp-amount">
                Amount ($) *
              </label>
              <input
                id="exp-amount"
                type="number"
                step="0.01"
                min="0.01"
                required
                placeholder="0.00"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="ff-form-input"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label className="ff-form-label" htmlFor="exp-vehicle">
                Associated Vehicle
              </label>
              <select
                id="exp-vehicle"
                value={formData.vehicleId}
                onChange={(e) => setFormData({ ...formData, vehicleId: e.target.value })}
                className="ff-form-select"
              >
                <option value="">General / None</option>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.registrationNumber} ({v.model})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="ff-form-label" htmlFor="exp-driver">
                Associated Driver
              </label>
              <select
                id="exp-driver"
                value={formData.driverId}
                onChange={(e) => setFormData({ ...formData, driverId: e.target.value })}
                className="ff-form-select"
              >
                <option value="">General / None</option>
                {drivers.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.driverName || (d.user ? d.user.fullName : `Driver #${d.id}`)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label className="ff-form-label" htmlFor="exp-date">
                Expense Date *
              </label>
              <input
                id="exp-date"
                type="date"
                required
                value={formData.expenseDate}
                onChange={(e) => setFormData({ ...formData, expenseDate: e.target.value })}
                className="ff-form-input"
              />
            </div>
            <div>
              <label className="ff-form-label" htmlFor="exp-payment">
                Payment Method
              </label>
              <select
                id="exp-payment"
                value={formData.paymentMethod}
                onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                className="ff-form-select"
              >
                <option value="CORPORATE_CARD">Corporate Fuel Card</option>
                <option value="COMPANY_ACCOUNT">Direct Company ACH</option>
                <option value="CASH_REIMBURSEMENT">Driver Cash Reimbursement</option>
                <option value="FLEET_CREDIT">Depot Fleet Credit</option>
              </select>
            </div>
            <div>
              <label className="ff-form-label" htmlFor="exp-receipt">
                Receipt / Invoice #
              </label>
              <input
                id="exp-receipt"
                type="text"
                placeholder="e.g. REC-99214"
                value={formData.receiptNumber}
                onChange={(e) => setFormData({ ...formData, receiptNumber: e.target.value })}
                className="ff-form-input"
              />
            </div>
          </div>

          <div>
            <label className="ff-form-label" htmlFor="exp-notes">
              Notes &amp; Vendor Description
            </label>
            <textarea
              id="exp-notes"
              rows={2}
              placeholder="e.g. 50 gallons diesel at Shell Interstate 90, Exit 42..."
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
              {saving ? 'Logging...' : 'Submit Expense'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      {deleteTarget && (
        <ConfirmDialog
          isOpen={true}
          onClose={() => !deleting && setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
          title="Delete Expense Record"
          message={`Are you sure you want to delete expense #${deleteTarget.id} of $${deleteTarget.amount}?`}
          confirmLabel="Delete Expense"
          isDanger={true}
          loading={deleting}
        />
      )}
    </div>
  );
}

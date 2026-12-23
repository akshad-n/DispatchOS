import { useState, useEffect, useCallback } from 'react';
import {
  Shield,
  User,
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  Mail,
  Phone,
  RefreshCw,
  UserCheck,
  UserX,
} from 'lucide-react';
import { userService } from '../services/userService';
import { DataTable } from '../components/DataTable';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { SkeletonTable } from '../components/Skeleton';
import { ErrorAlert } from '../components/ErrorAlert';
import { useToast } from '../hooks/useToast';
import { formatTimestamp } from '../utils/formatters';

const ROLE_OPTIONS = ['ADMIN', 'MANAGER', 'DRIVER', 'CUSTOMER'];

export function UserManagementPage() {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(0);

  // Filters
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  // Create User Modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    role: 'CUSTOMER',
    enabled: true,
  });

  // Toggle Confirm Dialog
  const [toggleTarget, setToggleTarget] = useState(null);
  const [toggling, setToggling] = useState(false);

  const loadUsers = useCallback(
    async (page = 0) => {
      setLoading(true);
      setError('');
      try {
        const res = await userService.getUsers({
          search: search.trim() || undefined,
          role: roleFilter || undefined,
          page,
          size: 10,
        });
        setUsers(res.data.content || []);
        setTotalElements(res.data.totalElements || 0);
        setTotalPages(res.data.totalPages || 1);
        setCurrentPage(res.data.number || 0);
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Failed to load user accounts');
        toast.error('Unable to fetch users');
      } finally {
        setLoading(false);
      }
    },
    [search, roleFilter, toast]
  );

  useEffect(() => {
    loadUsers(0);
  }, [loadUsers]);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await userService.createUser(formData);
      toast.success(`User account for ${formData.fullName} created successfully!`);
      setCreateModalOpen(false);
      setFormData({
        fullName: '',
        email: '',
        password: '',
        phone: '',
        role: 'CUSTOMER',
        enabled: true,
      });
      loadUsers(0);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to create user');
    } finally {
      setCreating(false);
    }
  };

  const handleConfirmToggle = async () => {
    if (!toggleTarget) return;
    setToggling(true);
    try {
      const res = await userService.toggleUserStatus(toggleTarget.id);
      toast.success(res.message || `User ${res.data.fullName} status updated`);
      setToggleTarget(null);
      loadUsers(currentPage);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Status toggle failed');
    } finally {
      setToggling(false);
    }
  };

  const columns = [
    {
      header: 'User',
      accessor: 'fullName',
      cell: (row) => (
        <div>
          <div style={{ fontWeight: 600, color: 'var(--ff-slate-900)' }}>{row.fullName}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Mail size={12} /> {row.email}
          </div>
        </div>
      ),
    },
    {
      header: 'Role',
      accessor: 'role',
      cell: (row) => {
        let pillClass = 'ff-pill-primary';
        if (row.role === 'ADMIN') pillClass = 'ff-pill-danger';
        if (row.role === 'MANAGER') pillClass = 'ff-pill-warn';
        if (row.role === 'DRIVER') pillClass = 'ff-pill-success';
        return <span className={`ff-pill ${pillClass}`} style={{ fontWeight: 700 }}>{row.role}</span>;
      },
    },
    {
      header: 'Phone',
      accessor: 'phone',
      cell: (row) => row.phone || '—',
    },
    {
      header: 'Status',
      accessor: 'enabled',
      cell: (row) => (
        <span
          className={`ff-pill ${row.enabled ? 'ff-pill-success' : 'ff-pill-secondary'}`}
          style={{ fontSize: '0.75rem' }}
        >
          {row.enabled ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
          {row.enabled ? 'Active' : 'Disabled'}
        </span>
      ),
    },
    {
      header: 'Created Date',
      accessor: 'createdAt',
      cell: (row) => formatTimestamp(row.createdAt),
    },
    {
      header: 'Actions',
      cell: (row) => (
        <button
          type="button"
          onClick={() => setToggleTarget(row)}
          className={`ff-btn ${row.enabled ? 'ff-btn-outline' : 'ff-btn-secondary'}`}
          style={{ padding: '0.3rem 0.65rem', fontSize: '0.75rem' }}
        >
          {row.enabled ? (
            <>
              <UserX size={13} style={{ color: '#ef4444' }} /> Disable
            </>
          ) : (
            <>
              <UserCheck size={13} style={{ color: '#10b981' }} /> Enable
            </>
          )}
        </button>
      ),
    },
  ];

  return (
    <div>
      {/* Page Header */}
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
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, margin: 0 }}>System User Accounts</h1>
          <p style={{ margin: '0.25rem 0 0 0', color: 'var(--ff-slate-500)', fontSize: '0.9rem' }}>
            Manage role permissions, onboard team members, and toggle user system access.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateModalOpen(true)}
          className="ff-btn ff-btn-primary"
        >
          <Plus size={16} /> Add New User
        </button>
      </div>

      {/* Filter Bar */}
      {error && <ErrorAlert message={error} />}

      <div className="ff-card" style={{ padding: '1rem', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#94a3b8',
              }}
            />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="ff-form-input"
              style={{ paddingLeft: '2.25rem' }}
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="ff-form-select"
            style={{ width: '160px' }}
          >
            <option value="">All Roles</option>
            {ROLE_OPTIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => loadUsers(currentPage)}
            className="ff-btn ff-btn-secondary"
          >
            <RefreshCw size={14} className={loading ? 'ff-spin' : ''} /> Refresh
          </button>
        </div>
      </div>

      {/* Data Table / Skeletons */}
      {loading ? (
        <SkeletonTable rows={6} cols={5} />
      ) : (
        <DataTable
          columns={columns}
          data={users}
          currentPage={currentPage}
          totalPages={totalPages}
          totalElements={totalElements}
          onPageChange={(page) => loadUsers(page)}
          emptyMessage="No user accounts matched the filter criteria."
        />
      )}

      {/* Create User Modal */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => !creating && setCreateModalOpen(false)}
        title="Create New System User"
      >
        <form onSubmit={handleCreateSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label className="ff-form-label" htmlFor="user-name">
              Full Name *
            </label>
            <input
              id="user-name"
              type="text"
              required
              placeholder="e.g. Sarah Connor"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              className="ff-form-input"
            />
          </div>

          <div>
            <label className="ff-form-label" htmlFor="user-email">
              Email Address *
            </label>
            <input
              id="user-email"
              type="email"
              required
              placeholder="s.connor@fleetflow.local"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="ff-form-input"
            />
          </div>

          <div>
            <label className="ff-form-label" htmlFor="user-password">
              Initial Password * (min 6 characters)
            </label>
            <input
              id="user-password"
              type="password"
              required
              minLength={6}
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="ff-form-input"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label className="ff-form-label" htmlFor="user-role">
                Assigned Role *
              </label>
              <select
                id="user-role"
                required
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="ff-form-select"
              >
                {ROLE_OPTIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="ff-form-label" htmlFor="user-phone">
                Phone Number
              </label>
              <input
                id="user-phone"
                type="text"
                placeholder="+1-555-0199"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="ff-form-input"
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button
              type="button"
              disabled={creating}
              onClick={() => setCreateModalOpen(false)}
              className="ff-btn ff-btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="ff-btn ff-btn-primary"
            >
              {creating ? 'Creating Account...' : 'Create Account'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Confirm Disable/Enable Dialog */}
      {toggleTarget && (
        <ConfirmDialog
          isOpen={true}
          onClose={() => !toggling && setToggleTarget(null)}
          onConfirm={handleConfirmToggle}
          title={`${toggleTarget.enabled ? 'Disable' : 'Enable'} Account`}
          message={`Are you sure you want to ${toggleTarget.enabled ? 'deactivate' : 're-activate'} login access for ${toggleTarget.fullName} (${toggleTarget.email})?`}
          confirmLabel={toggleTarget.enabled ? 'Disable Account' : 'Enable Account'}
          isDanger={toggleTarget.enabled}
          loading={toggling}
        />
      )}
    </div>
  );
}

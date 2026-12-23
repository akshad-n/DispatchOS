import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Eye, Filter, Package, Plus, Search, X } from 'lucide-react';
import { shipmentService } from '../services/shipmentService';
import { DataTable } from '../components/DataTable';
import { ErrorAlert } from '../components/ErrorAlert';
import { useAuth } from '../hooks/useAuth';
import { formatTimestamp } from '../utils/formatters';

const STATUS_OPTIONS = [
  'BOOKED',
  'APPROVED',
  'ASSIGNED',
  'PICKED_UP',
  'IN_TRANSIT',
  'DELIVERED',
  'REJECTED',
  'CANCELLED',
];

export function ShipmentListPage() {
  const { user } = useAuth();
  const isStaff = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  const loadShipments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await shipmentService.getShipments({
        search: search.trim() || undefined,
        status: statusFilter || undefined,
        page,
        size: 10,
      });
      if (res.data) {
        setShipments(res.data.content);
        setTotalPages(res.data.totalPages);
        setTotalElements(res.data.totalElements);
      }
    } catch (err) {
      setError(err.message || 'Failed to load shipments');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page]);

  useEffect(() => {
    loadShipments();
  }, [loadShipments]);

  const handleApproval = async (id, approved) => {
    const reason = !approved ? window.prompt('Reason for booking rejection:') : undefined;
    if (!approved && reason === null) return; // user cancelled prompt

    try {
      await shipmentService.approveOrReject(id, { approved, rejectionReason: reason });
      loadShipments();
    } catch (err) {
      alert(err.message || 'Approval action failed');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'DELIVERED':
        return 'ff-pill-success';
      case 'BOOKED':
      case 'APPROVED':
      case 'ASSIGNED':
      case 'IN_TRANSIT':
        return 'ff-pill-warn';
      case 'REJECTED':
      case 'CANCELLED':
      default:
        return 'ff-pill-error';
    }
  };

  const columns = [
    {
      header: 'Tracking Number',
      accessor: 'trackingNumber',
      render: (s) => (
        <Link to={`/shipments/${s.id}`} style={{ fontWeight: 700, color: 'var(--ff-blue-600)' }}>
          {s.trackingNumber}
        </Link>
      ),
    },
    {
      header: 'Customer',
      accessor: 'customerName',
      render: (s) => s.customerName || '—',
    },
    {
      header: 'Route',
      render: (s) => (
        <span style={{ fontSize: '0.85rem' }}>
          {s.pickupAddress.split(',')[0]} &rarr; {s.destinationAddress.split(',')[0]}
        </span>
      ),
    },
    {
      header: 'Weight / Cost',
      render: (s) => (
        <span>
          {s.weight} kg &bull; <strong>${Number(s.shippingCost).toFixed(2)}</strong>
        </span>
      ),
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (s) => <span className={`ff-pill ${getStatusBadge(s.status)}`}>{s.status}</span>,
    },
    {
      header: 'Booked On',
      accessor: 'bookingDate',
      render: (s) => formatTimestamp(s.bookingDate),
    },
    {
      header: 'Actions',
      render: (s) => (
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <Link
            to={`/shipments/${s.id}`}
            className="ff-btn ff-btn-outline"
            style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}
          >
            <Eye size={14} /> View
          </Link>

          {isStaff && s.status === 'BOOKED' && (
            <>
              <button
                type="button"
                className="ff-btn ff-btn-primary"
                style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}
                onClick={() => handleApproval(s.id, true)}
                title="Approve Booking"
              >
                <Check size={14} /> Approve
              </button>
              <button
                type="button"
                className="ff-btn ff-btn-outline"
                style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem', color: 'var(--ff-error-text)' }}
                onClick={() => handleApproval(s.id, false)}
                title="Reject Booking"
              >
                <X size={14} /> Reject
              </button>
            </>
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
            <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 800 }}>
              {isStaff ? 'Consignment Dispatch & Bookings' : 'My Shipment Bookings'}
            </h1>
            <p style={{ margin: 0, color: 'var(--ff-slate-500)', fontSize: '0.9rem' }}>
              Track logistics manifests, approvals, delivery assignments, and fulfillment milestones
            </p>
          </div>

          <Link to="/shipments/book" className="ff-btn ff-btn-primary">
            <Plus size={16} /> Book New Shipment
          </Link>
        </div>

        {error && (
          <div style={{ marginBottom: '1.25rem' }}>
            <ErrorAlert title="Error Loading Shipments" message={error} onRetry={loadShipments} />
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
              placeholder="Search by tracking number, customer, or destination..."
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
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Data Table */}
        <div className="ff-card" style={{ padding: 0, overflow: 'hidden' }}>
          <DataTable
            columns={columns}
            data={shipments}
            loading={loading}
            page={page}
            totalPages={totalPages}
            totalElements={totalElements}
            onPageChange={setPage}
            emptyMessage="No shipments found matching your criteria."
          />
        </div>
      </div>
    </section>
  );
}

import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Truck,
  Users,
  Package,
  CheckCircle2,
  Clock,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  PlusCircle,
  Navigation,
  DollarSign,
  Wrench,
  Shield,
  FileText,
  Search,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useAuth } from '../hooks/useAuth';
import { analyticsService } from '../services/analyticsService';
import { shipmentService } from '../services/shipmentService';
import { trackingService } from '../services/trackingService';
import { SkeletonCard } from '../components/Skeleton';
import { useToast } from '../hooks/useToast';

const STATUS_PIE_COLORS = {
  BOOKED: '#94a3b8',
  APPROVED: '#a855f7',
  ASSIGNED: '#3b82f6',
  PICKED_UP: '#0284c7',
  IN_TRANSIT: '#0284c7',
  OUT_FOR_DELIVERY: '#0ea5e9',
  DELIVERED: '#10b981',
  FAILED_DELIVERY: '#ef4444',
  CANCELLED: '#64748b',
  RETURNED: '#f59e0b',
  REJECTED: '#dc2626',
};

export function DashboardPage() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const role = user?.role || 'CUSTOMER';
  const isAdmin = role === 'ADMIN';
  const isManager = role === 'MANAGER';
  const isStaff = isAdmin || isManager;
  const isDriver = role === 'DRIVER';
  const isCustomer = role === 'CUSTOMER';

  const [stats, setStats] = useState(null);
  const [recentShipments, setRecentShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quickTrackId, setQuickTrackId] = useState('');

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const shipmentsRequest = isDriver
        ? trackingService
            .getDriverDeliveries()
            .then((res) => ({
              data: {
                content: (res.data || []).slice(0, 5).map((d) => ({
                  id: d.shipmentId,
                  trackingNumber: d.trackingNumber,
                  customerName: d.customerName,
                  pickupAddress: d.pickupAddress,
                  destinationAddress: d.destinationAddress,
                  shipmentType: d.shipmentType,
                  weight: d.weight,
                  status: d.status,
                })),
              },
            }))
            .catch(() => ({ data: { content: [] } }))
        : shipmentService.getShipments({ size: 5 });

      const [statsRes, shipRes] = await Promise.all([
        analyticsService.getDashboardStats(),
        shipmentsRequest,
      ]);
      setStats(statsRes.data);
      setRecentShipments(shipRes.data.content || []);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to load live dashboard telemetry');
    } finally {
      setLoading(false);
    }
  }, [isDriver, toast]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleQuickTrackSubmit = (e) => {
    e.preventDefault();
    if (quickTrackId.trim()) {
      navigate(`/track?q=${encodeURIComponent(quickTrackId.trim())}`);
    }
  };

  const pieChartData = stats?.shipmentsByStatus
    ? Object.entries(stats.shipmentsByStatus)
        .filter(([, count]) => count > 0)
        .map(([status, count]) => ({
          name: status.replace(/_/g, ' '),
          value: count,
          rawStatus: status,
        }))
    : [];

  return (
    <div>
      {/* Welcome Banner */}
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
              Welcome, {user?.fullName || 'User'}
            </h1>
            <span className="ff-pill ff-pill-primary" style={{ fontWeight: 700 }}>
              {role}
            </span>
          </div>
          <p style={{ margin: '0.25rem 0 0 0', color: 'var(--ff-slate-500)', fontSize: '0.9rem' }}>
            {isStaff && 'Live logistics operational telemetry, fleet utilization, and enterprise analytics.'}
            {isDriver && 'Your active transport assignments, route status, and drop-off confirmations.'}
            {isCustomer && 'Manage your scheduled cargo bookings, tracking milestones, and invoices.'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <button
            type="button"
            onClick={loadDashboardData}
            className="ff-btn ff-btn-secondary"
            disabled={loading}
          >
            <RefreshCw size={14} className={loading ? 'ff-spin' : ''} /> Refresh
          </button>
          {isCustomer && (
            <Link to="/shipments/book" className="ff-btn ff-btn-primary">
              <PlusCircle size={15} /> Book Shipment
            </Link>
          )}
          {isStaff && (
            <Link to="/shipments/book" className="ff-btn ff-btn-primary">
              <PlusCircle size={15} /> Create Shipment
            </Link>
          )}
        </div>
      </div>

      {/* Staff Alert for Pending Approvals */}
      {isStaff && stats?.pendingApprovalShipments > 0 && (
        <div
          style={{
            backgroundColor: '#eff6ff',
            border: '1px solid #bfdbfe',
            borderRadius: '10px',
            padding: '1rem 1.25rem',
            marginBottom: '1.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: '#3b82f6',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Clock size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 700, color: '#1e3a8a' }}>
                {stats.pendingApprovalShipments} Pending Booking Request{stats.pendingApprovalShipments === 1 ? '' : 's'}
              </div>
              <div style={{ fontSize: '0.85rem', color: '#3b82f6' }}>
                New customer shipments require manager review and approval before resource dispatch.
              </div>
            </div>
          </div>
          <Link
            to="/shipments?status=BOOKED"
            className="ff-btn ff-btn-primary"
            style={{ fontSize: '0.85rem', padding: '0.45rem 0.9rem' }}
          >
            Review Bookings &rarr;
          </Link>
        </div>
      )}

      {/* KPI Cards Grid */}
      {loading || !stats ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1rem',
            marginBottom: '1.5rem',
          }}
        >
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1rem',
            marginBottom: '1.5rem',
          }}
        >
          {/* Card 1 */}
          <div className="ff-card" style={{ borderLeft: '4px solid #0284c7', padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#0284c7', textTransform: 'uppercase' }}>
                {isStaff ? 'Commercial Fleet' : isDriver ? 'My Deliveries' : 'My Shipments'}
              </span>
              <Truck size={18} color="#0284c7" />
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', margin: '0.35rem 0' }}>
              {isStaff ? stats.totalVehicles : stats.totalShipments}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
              {isStaff && `${stats.activeVehicles} active on trip &bull; ${stats.maintenanceVehicles} in maintenance`}
              {isDriver && `${stats.inTransitShipments} active deliveries in progress`}
              {isCustomer && `${stats.deliveredShipments} fulfilled drop-offs`}
            </div>
          </div>

          {/* Card 2 */}
          <div className="ff-card" style={{ borderLeft: '4px solid #3b82f6', padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#2563eb', textTransform: 'uppercase' }}>
                {isStaff ? 'Active Drivers' : 'In Transit Cargo'}
              </span>
              <Package size={18} color="#2563eb" />
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', margin: '0.35rem 0' }}>
              {isStaff ? stats.totalDrivers : stats.inTransitShipments}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
              {isStaff && `${stats.onDutyDrivers} on duty &bull; ${stats.availableDrivers} ready for dispatch`}
              {!isStaff && 'Actively en route to destination'}
            </div>
          </div>

          {/* Card 3 */}
          <div className="ff-card" style={{ borderLeft: '4px solid #10b981', padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#059669', textTransform: 'uppercase' }}>
                Delivered Shipments
              </span>
              <CheckCircle2 size={18} color="#059669" />
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', margin: '0.35rem 0' }}>
              {stats.deliveredShipments}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#059669', fontWeight: 600 }}>
              Completed deliveries
            </div>
          </div>

          {/* Card 4 */}
          <div className="ff-card" style={{ borderLeft: '4px solid #f59e0b', padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#d97706', textTransform: 'uppercase' }}>
                {isStaff ? 'Gross Turnover' : 'Billing Total'}
              </span>
              <DollarSign size={18} color="#d97706" />
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', margin: '0.35rem 0' }}>
              ${Number(stats.totalRevenue || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
              {isStaff && `Operating Outlay: $${Number(stats.totalExpenses || 0).toFixed(2)}`}
              {!isStaff && 'Audited freight invoices'}
            </div>
          </div>
        </div>
      )}

      {/* Main Content Grid: Charts + Quick Widgets */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '1.5rem',
          marginBottom: '1.5rem',
        }}
      >
        {/* Status Distribution Chart */}
        <div className="ff-card" style={{ padding: '1.5rem' }}>
          <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.05rem', fontWeight: 700 }}>
            Logistics Pipeline Status Breakdown
          </h3>
          {pieChartData.length > 0 ? (
            <div style={{ width: '100%', height: '240px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieChartData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={STATUS_PIE_COLORS[entry.rawStatus] || '#0284c7'}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '3rem 0', color: '#94a3b8' }}>
              No active shipment distribution data.
            </div>
          )}
        </div>

        {/* Quick Tracker / Action Card */}
        <div className="ff-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <Navigation size={18} color="var(--ff-primary)" />
              <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>Quick Shipment Tracker</h3>
            </div>
            <p style={{ margin: '0 0 1rem 0', color: 'var(--ff-slate-500)', fontSize: '0.875rem' }}>
              Track any consignment across its 7-stage workflow telemetry with real-time GPS locations.
            </p>

            <form onSubmit={handleQuickTrackSubmit} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
              <input
                type="text"
                placeholder="e.g. FF-20261127-123456"
                value={quickTrackId}
                onChange={(e) => setQuickTrackId(e.target.value)}
                className="ff-form-input"
                style={{ textTransform: 'uppercase', flex: 1 }}
              />
              <button type="submit" className="ff-btn ff-btn-primary">
                Track
              </button>
            </form>
          </div>

          <div
            style={{
              backgroundColor: 'var(--ff-slate-50)',
              borderRadius: '8px',
              padding: '1rem',
              border: '1px solid var(--ff-slate-200)',
            }}
          >
            <div style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.5rem' }}>
              Quick Module Navigation
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <Link to="/shipments" className="ff-btn ff-btn-secondary" style={{ fontSize: '0.8rem', padding: '0.35rem 0.65rem' }}>
                <Package size={13} /> Shipments
              </Link>
              {isStaff && (
                <>
                  <Link to="/vehicles" className="ff-btn ff-btn-secondary" style={{ fontSize: '0.8rem', padding: '0.35rem 0.65rem' }}>
                    <Truck size={13} /> Fleet Vehicles
                  </Link>
                  <Link to="/maintenance" className="ff-btn ff-btn-secondary" style={{ fontSize: '0.8rem', padding: '0.35rem 0.65rem' }}>
                    <Wrench size={13} /> Maintenance
                  </Link>
                  <Link to="/expenses" className="ff-btn ff-btn-secondary" style={{ fontSize: '0.8rem', padding: '0.35rem 0.65rem' }}>
                    <DollarSign size={13} /> Expenses
                  </Link>
                </>
              )}
              {isDriver && (
                <Link to="/driver/deliveries" className="ff-btn ff-btn-primary" style={{ fontSize: '0.8rem', padding: '0.35rem 0.65rem' }}>
                  <Navigation size={13} /> Active Deliveries
                </Link>
              )}
              {isCustomer && (
                <Link to="/invoices" className="ff-btn ff-btn-secondary" style={{ fontSize: '0.8rem', padding: '0.35rem 0.65rem' }}>
                  <FileText size={13} /> View Invoices
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Operational Manifests Table */}
      <div className="ff-card" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>Recent Operational Shipments</h3>
          <Link to="/shipments" className="ff-btn ff-btn-outline" style={{ fontSize: '0.8rem', padding: '0.3rem 0.65rem' }}>
            View Full Manifest &rarr;
          </Link>
        </div>

        {recentShipments.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--ff-slate-200)', textAlign: 'left', color: 'var(--ff-slate-500)' }}>
                  <th style={{ padding: '0.65rem' }}>Tracking #</th>
                  <th style={{ padding: '0.65rem' }}>Customer</th>
                  <th style={{ padding: '0.65rem' }}>Route</th>
                  <th style={{ padding: '0.65rem' }}>Cargo</th>
                  <th style={{ padding: '0.65rem' }}>Status</th>
                  <th style={{ padding: '0.65rem', textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentShipments.map((s) => (
                  <tr key={s.id} style={{ borderBottom: '1px solid var(--ff-slate-100)' }}>
                    <td style={{ padding: '0.65rem', fontWeight: 700 }}>
                      <Link to={`/shipments/${s.id}`} style={{ color: 'var(--ff-primary)' }}>
                        {s.trackingNumber}
                      </Link>
                    </td>
                    <td style={{ padding: '0.65rem' }}>{s.customerName}</td>
                    <td style={{ padding: '0.65rem', color: 'var(--ff-slate-600)', fontSize: '0.8rem' }}>
                      {s.pickupAddress} &rarr; {s.destinationAddress}
                    </td>
                    <td style={{ padding: '0.65rem' }}>
                      {s.shipmentType} ({s.weight} kg)
                    </td>
                    <td style={{ padding: '0.65rem' }}>
                      <span className={`ff-pill ${s.status === 'DELIVERED' ? 'ff-pill-success' : 'ff-pill-primary'}`} style={{ fontSize: '0.75rem', fontWeight: 700 }}>
                        {s.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td style={{ padding: '0.65rem', textAlign: 'right' }}>
                      <Link to={`/shipments/${s.id}`} className="ff-btn ff-btn-outline" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--ff-slate-500)' }}>
            No recent shipments to display.
          </div>
        )}
      </div>
    </div>
  );
}

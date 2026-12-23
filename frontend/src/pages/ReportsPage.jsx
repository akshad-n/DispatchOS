import { useState, useEffect, useCallback } from 'react';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Package,
  CheckCircle2,
  Download,
  Calendar,
  RefreshCw,
  PieChart as PieIcon,
  Truck,
  Award,
  AlertCircle,
  FileText,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { analyticsService } from '../services/analyticsService';
import { SkeletonCard, SkeletonTable } from '../components/Skeleton';
import { useToast } from '../hooks/useToast';

const PIE_COLORS = ['#0284c7', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#64748b'];

const TIME_RANGES = [
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: '90d', label: 'Last Quarter (90d)' },
  { value: '1y', label: 'Year to Date (1y)' },
];

export function ReportsPage() {
  const toast = useToast();
  const [timeRange, setTimeRange] = useState('30d');
  const [reportData, setReportData] = useState(null);
  const [financialSummary, setFinancialSummary] = useState(null);
  const [vehicleUtil, setVehicleUtil] = useState(null);
  const [driverPerf, setDriverPerf] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAllAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const [repRes, finRes, utilRes, drvRes] = await Promise.all([
        analyticsService.getAnalyticsReport({ timeRange }),
        analyticsService.getFinancialSummary({ timeRange }),
        analyticsService.getVehicleUtilization(),
        analyticsService.getDriverPerformance(),
      ]);

      setReportData(repRes.data);
      setFinancialSummary(finRes.data);
      setVehicleUtil(utilRes.data);
      setDriverPerf(drvRes.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to generate reports');
    } finally {
      setLoading(false);
    }
  }, [timeRange, toast]);

  useEffect(() => {
    loadAllAnalytics();
  }, [loadAllAnalytics]);

  const handleExportCSV = () => {
    if (!reportData) return;
    const rows = [
      ['Metric', 'Value'],
      ['Time Window', timeRange],
      ['Total Gross Revenue', `$${Number(reportData.totalRevenue || 0).toFixed(2)}`],
      ['Total Operating Expenses', `$${Number(reportData.totalExpenses || 0).toFixed(2)}`],
      ['Net Profit Margin', `$${Number(reportData.netProfit || 0).toFixed(2)}`],
      ['Total Completed Deliveries', reportData.totalCompletedDeliveries],
      ['Delivery Success Rate', `${reportData.deliverySuccessRate}%`],
      ['Total Fleet Vehicles', vehicleUtil?.totalVehicles || 0],
      ['Active Vehicles (On-Trip)', vehicleUtil?.activeVehicles || 0],
      ['Fleet Utilization Rate', `${vehicleUtil?.utilizationRatePercent || 0}%`],
      [''],
      ['Driver Name', 'Licence', 'Trips', 'Completed', 'Success Rate %'],
      ...driverPerf.map((d) => [
        d.driverName,
        d.licenceNumber,
        d.totalTrips,
        d.completedTrips,
        `${d.successRatePercent}%`,
      ]),
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `FleetFlow_Operational_Financial_Report_${timeRange}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Complete executive report exported to CSV');
  };

  const expensePieData = reportData?.expensesByCategory
    ? Object.entries(reportData.expensesByCategory).map(([key, val]) => ({
        name: key.replace(/_/g, ' '),
        value: Number(val),
      }))
    : [];

  const shipmentTypeData = reportData?.shipmentsByType
    ? Object.entries(reportData.shipmentsByType).map(([key, val]) => ({
        type: key.replace(/_/g, ' '),
        count: Number(val),
      }))
    : [];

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
          <h1 className="ff-page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <BarChart3 size={28} style={{ color: 'var(--ff-primary)' }} />
            Financial Management & Operational Analytics
          </h1>
          <p className="ff-page-subtitle">
            Executive visibility into logistics revenue, operating expenditures, fleet utilization, and driver performance.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <select
            className="ff-select"
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            style={{ minWidth: '170px' }}
          >
            {TIME_RANGES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>

          <button className="ff-btn ff-btn-outline" onClick={loadAllAnalytics}>
            <RefreshCw size={16} />
            Refresh
          </button>

          <button className="ff-btn ff-btn-primary" onClick={handleExportCSV} disabled={loading || !reportData}>
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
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
          <div className="ff-card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', fontWeight: 600 }}>GROSS REVENUE</span>
              <div style={{ padding: '0.4rem', borderRadius: '0.375rem', background: '#ecfdf5', color: '#10b981' }}>
                <TrendingUp size={18} />
              </div>
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a' }}>
              ${Number(reportData?.totalRevenue || 0).toFixed(2)}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#10b981', marginTop: '0.25rem' }}>
              {financialSummary?.paidInvoices || 0} paid / {financialSummary?.totalInvoices || 0} total invoices
            </div>
          </div>

          <div className="ff-card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', fontWeight: 600 }}>OPERATING EXPENSES</span>
              <div style={{ padding: '0.4rem', borderRadius: '0.375rem', background: '#fef2f2', color: '#ef4444' }}>
                <DollarSign size={18} />
              </div>
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a' }}>
              ${Number(reportData?.totalExpenses || 0).toFixed(2)}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--ff-slate-500)', marginTop: '0.25rem' }}>
              Fuel, maintenance, driver & tolls
            </div>
          </div>

          <div className="ff-card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', fontWeight: 600 }}>NET MARGIN</span>
              <div style={{ padding: '0.4rem', borderRadius: '0.375rem', background: '#eff6ff', color: '#2563eb' }}>
                <Award size={18} />
              </div>
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#2563eb' }}>
              ${Number(reportData?.netProfit || 0).toFixed(2)}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--ff-slate-500)', marginTop: '0.25rem' }}>
              Net operating profit
            </div>
          </div>

          <div className="ff-card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', fontWeight: 600 }}>FLEET UTILIZATION</span>
              <div style={{ padding: '0.4rem', borderRadius: '0.375rem', background: '#f5f3ff', color: '#8b5cf6' }}>
                <Truck size={18} />
              </div>
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a' }}>
              {vehicleUtil?.utilizationRatePercent || 0}%
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--ff-slate-500)', marginTop: '0.25rem' }}>
              {vehicleUtil?.activeVehicles || 0} active / {vehicleUtil?.totalVehicles || 0} total vehicles
            </div>
          </div>
        </div>
      )}

      {/* Charts Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))',
          gap: '1.5rem',
          marginBottom: '1.5rem',
        }}
      >
        {/* Monthly Revenue & Throughput */}
        <div className="ff-card" style={{ padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <TrendingUp size={20} style={{ color: 'var(--ff-primary)' }} />
            Monthly Revenue & Deliveries Run Rate
          </h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', marginBottom: '1.25rem' }}>
            6-month historical freight billing volume and delivered shipments.
          </p>

          <div style={{ width: '100%', height: 260 }}>
            {reportData?.monthlyThroughput?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={reportData.monthlyThroughput}>
                  <defs>
                    <linearGradient id="reportRevGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={(val) => `$${val}`} />
                  <Tooltip formatter={(value) => [`$${Number(value).toFixed(2)}`, 'Revenue']} />
                  <Area type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={2} fillOpacity={1} fill="url(#reportRevGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ff-slate-400)' }}>
                No throughput data recorded
              </div>
            )}
          </div>
        </div>

        {/* Expenses by Category Breakdown */}
        <div className="ff-card" style={{ padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <PieIcon size={20} style={{ color: 'var(--ff-primary)' }} />
            Operating Expenses by Category
          </h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', marginBottom: '1.25rem' }}>
            Category-wise breakdown across fuel, maintenance, tolls, driver expenses and logistics.
          </p>

          <div style={{ width: '100%', height: 260 }}>
            {expensePieData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expensePieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {expensePieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`$${Number(value).toFixed(2)}`, 'Amount']} />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ff-slate-400)' }}>
                No operating expenses logged in this window
              </div>
            )}
          </div>
        </div>

        {/* Freight Volume by Shipment Type */}
        <div className="ff-card" style={{ padding: '1.5rem', gridColumn: '1 / -1' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Package size={20} style={{ color: 'var(--ff-primary)' }} />
            Shipment Volume by Freight Category
          </h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', marginBottom: '1.25rem' }}>
            Distribution of cargo bookings across standard, express, heavy, and fragile handling.
          </p>

          <div style={{ width: '100%', height: 200 }}>
            {shipmentTypeData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={shipmentTypeData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="type" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#0284c7" radius={[4, 4, 0, 0]} name="Shipments" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ff-slate-400)' }}>
                No shipment type records available
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Driver Performance Section */}
      <div className="ff-card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Award size={20} style={{ color: 'var(--ff-primary)' }} />
              Driver Delivery Performance & Success Metrics
            </h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)' }}>
              Completed trip deliveries, failure tracking, and reliability scores per driver.
            </p>
          </div>
        </div>

        {driverPerf.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--ff-slate-400)' }}>
            No driver assignments on record yet.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="ff-table">
              <thead>
                <tr>
                  <th>Driver Name</th>
                  <th>Licence Number</th>
                  <th>Availability</th>
                  <th>Total Assigned Trips</th>
                  <th>Completed Deliveries</th>
                  <th>Failed Trips</th>
                  <th>Delivery Success Rate</th>
                </tr>
              </thead>
              <tbody>
                {driverPerf.map((d) => (
                  <tr key={d.driverId}>
                    <td>
                      <strong style={{ color: 'var(--ff-primary)' }}>{d.driverName}</strong>
                    </td>
                    <td>{d.licenceNumber}</td>
                    <td>
                      <span className={`ff-pill ${d.status === 'AVAILABLE' ? 'ff-pill-success' : 'ff-pill-warning'}`}>
                        {d.status}
                      </span>
                    </td>
                    <td>{d.totalTrips}</td>
                    <td>
                      <span style={{ color: '#16a34a', fontWeight: 600 }}>{d.completedTrips}</span>
                    </td>
                    <td>
                      <span style={{ color: d.failedTrips > 0 ? '#ef4444' : '#64748b' }}>{d.failedTrips}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div
                          style={{
                            flex: 1,
                            height: '6px',
                            background: '#e2e8f0',
                            borderRadius: '3px',
                            overflow: 'hidden',
                            minWidth: '60px',
                          }}
                        >
                          <div
                            style={{
                              width: `${d.successRatePercent}%`,
                              height: '100%',
                              background: Number(d.successRatePercent) >= 90 ? '#10b981' : '#f59e0b',
                            }}
                          />
                        </div>
                        <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>{d.successRatePercent}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Fleet Utilization Detail */}
      <div className="ff-card" style={{ padding: '1.5rem' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Truck size={20} style={{ color: 'var(--ff-primary)' }} />
          Fleet Asset Utilization Breakdown
        </h2>
        <p style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', marginBottom: '1.25rem' }}>
          Total operational fleet capacity deployed across active delivery routes versus stand-by readiness.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
          <div style={{ padding: '1rem', borderRadius: '0.5rem', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase' }}>Total Vehicles</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{vehicleUtil?.totalVehicles || 0}</div>
          </div>
          <div style={{ padding: '1rem', borderRadius: '0.5rem', background: '#ecfdf5', border: '1px solid #a7f3d0' }}>
            <div style={{ fontSize: '0.75rem', color: '#047857', textTransform: 'uppercase' }}>Active On-Trip</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#047857' }}>{vehicleUtil?.activeVehicles || 0}</div>
          </div>
          <div style={{ padding: '1rem', borderRadius: '0.5rem', background: '#eff6ff', border: '1px solid #bfdbfe' }}>
            <div style={{ fontSize: '0.75rem', color: '#1d4ed8', textTransform: 'uppercase' }}>Available Ready</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1d4ed8' }}>{vehicleUtil?.availableVehicles || 0}</div>
          </div>
          <div style={{ padding: '1rem', borderRadius: '0.5rem', background: '#fffbeb', border: '1px solid #fde68a' }}>
            <div style={{ fontSize: '0.75rem', color: '#b45309', textTransform: 'uppercase' }}>Under Maintenance</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#b45309' }}>{vehicleUtil?.maintenanceVehicles || 0}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

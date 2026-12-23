import { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import {
  Truck,
  LayoutDashboard,
  Package,
  Navigation,
  Users,
  Shield,
  User,
  Wrench,
  DollarSign,
  BarChart3,
  LogOut,
  Menu,
  X,
  PlusCircle,
  FileText,
  Search,
  CheckSquare,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTracking, setSearchTracking] = useState('');
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const closeSidebar = () => setSidebarOpen(false);

  const handleLogout = async () => {
    closeSidebar();
    await logout();
    navigate('/');
  };

  const handleQuickTrack = (e) => {
    e.preventDefault();
    if (searchTracking.trim()) {
      navigate(`/track?q=${encodeURIComponent(searchTracking.trim())}`);
      setSearchTracking('');
      closeSidebar();
    }
  };

  const role = user?.role;
  const isAdmin = role === 'ADMIN';
  const isManager = role === 'MANAGER';
  const isStaff = isAdmin || isManager;
  const isDriver = role === 'DRIVER';
  const isCustomer = role === 'CUSTOMER';

  // Public unauthenticated layout
  if (!isAuthenticated) {
    return (
      <div className="ff-app-shell">
        <header className="ff-navbar">
          <div className="ff-container ff-navbar-inner">
            <Link to="/" className="ff-brand" onClick={closeSidebar}>
              <span className="ff-brand-icon">
                <Truck size={20} />
              </span>
              <span>FleetFlow</span>
            </Link>

            <button
              type="button"
              className="ff-mobile-toggle"
              aria-label="Toggle navigation menu"
              onClick={() => setSidebarOpen((prev) => !prev)}
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <nav className={`ff-nav-links ${sidebarOpen ? 'open' : ''}`} aria-label="Primary navigation">
              <NavLink to="/" end className="ff-nav-link" onClick={closeSidebar}>
                Home
              </NavLink>
              <NavLink to="/status" className="ff-nav-link" onClick={closeSidebar}>
                System Health
              </NavLink>
              <NavLink to="/track" className="ff-nav-link" onClick={closeSidebar}>
                Track Shipment
              </NavLink>
              <Link to="/login" className="ff-nav-link" onClick={closeSidebar}>
                Sign In
              </Link>
              <Link to="/register" className="ff-nav-cta" onClick={closeSidebar}>
                Register Account
              </Link>
            </nav>
          </div>
        </header>

        <main className="ff-main">
          <Outlet />
        </main>
      </div>
    );
  }

  // Authenticated Enterprise Navy Layout
  return (
    <div className="ff-layout-wrapper">
      {/* Mobile Backdrop */}
      <div
        className={`ff-sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={closeSidebar}
        aria-hidden="true"
      />

      {/* Enterprise Navy Sidebar */}
      <aside className={`ff-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="ff-sidebar-header">
          <Link to="/dashboard" className="ff-brand" onClick={closeSidebar} style={{ color: '#fff' }}>
            <span className="ff-brand-icon" style={{ width: '32px', height: '32px' }}>
              <Truck size={17} />
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
              <span style={{ fontSize: '1.05rem', fontWeight: 800 }}>FleetFlow</span>
              <span style={{ fontSize: '0.65rem', color: '#38bdf8', letterSpacing: '0.08em', fontWeight: 700 }}>
                ENTERPRISE
              </span>
            </div>
          </Link>
          <button
            type="button"
            className="ff-mobile-toggle"
            onClick={closeSidebar}
            style={{ color: '#94a3b8', border: 'none', padding: '4px' }}
          >
            <X size={18} />
          </button>
        </div>

        <nav className="ff-sidebar-nav" aria-label="Sidebar navigation">
          {/* Section: Overview */}
          <div>
            <div className="ff-sidebar-group-title">OVERVIEW</div>
            <NavLink to="/dashboard" end className="ff-sidebar-link" onClick={closeSidebar}>
              <LayoutDashboard size={17} />
              <span>Dashboard</span>
            </NavLink>
            {isStaff && (
              <NavLink to="/reports" className="ff-sidebar-link" onClick={closeSidebar}>
                <BarChart3 size={17} />
                <span>Analytics &amp; Reports</span>
              </NavLink>
            )}
          </div>

          {/* Section: Operations (Shipments & Tracking) */}
          <div>
            <div className="ff-sidebar-group-title">OPERATIONS</div>
            <NavLink to="/shipments" end className="ff-sidebar-link" onClick={closeSidebar}>
              <Package size={17} />
              <span>Shipment Hub</span>
            </NavLink>
            {(isStaff || isCustomer) && (
              <NavLink to="/shipments/book" className="ff-sidebar-link" onClick={closeSidebar}>
                <PlusCircle size={17} />
                <span>Book Shipment</span>
              </NavLink>
            )}
            <NavLink to="/track" className="ff-sidebar-link" onClick={closeSidebar}>
              <Navigation size={17} />
              <span>Real-Time Tracker</span>
            </NavLink>
            {isDriver && (
              <NavLink to="/driver/deliveries" className="ff-sidebar-link" onClick={closeSidebar}>
                <CheckSquare size={17} />
                <span>My Route Deliveries</span>
              </NavLink>
            )}
            {isCustomer && (
              <NavLink to="/invoices" className="ff-sidebar-link" onClick={closeSidebar}>
                <FileText size={17} />
                <span>Billing &amp; Invoices</span>
              </NavLink>
            )}
          </div>

          {/* Section: Fleet & Crew Management (Staff) */}
          {isStaff && (
            <div>
              <div className="ff-sidebar-group-title">FLEET &amp; CREW</div>
              <NavLink to="/vehicles" className="ff-sidebar-link" onClick={closeSidebar}>
                <Truck size={17} />
                <span>Vehicles</span>
              </NavLink>
              <NavLink to="/drivers" className="ff-sidebar-link" onClick={closeSidebar}>
                <User size={17} />
                <span>Drivers</span>
              </NavLink>
              <NavLink to="/customers" className="ff-sidebar-link" onClick={closeSidebar}>
                <Users size={17} />
                <span>Customers</span>
              </NavLink>
            </div>
          )}

          {/* Section: Maintenance & Finance (Staff or Drivers logging expenses) */}
          {(isStaff || isDriver) && (
            <div>
              <div className="ff-sidebar-group-title">LOGISTICS EXPENSES</div>
              {isStaff && (
                <NavLink to="/maintenance" className="ff-sidebar-link" onClick={closeSidebar}>
                  <Wrench size={17} />
                  <span>Fleet Maintenance</span>
                </NavLink>
              )}
              <NavLink to="/expenses" className="ff-sidebar-link" onClick={closeSidebar}>
                <DollarSign size={17} />
                <span>Operating Expenses</span>
              </NavLink>
            </div>
          )}

          {/* Section: Administration (Admin only) */}
          {isAdmin && (
            <div>
              <div className="ff-sidebar-group-title">SYSTEM ADMINISTRATION</div>
              <NavLink to="/admin/users" className="ff-sidebar-link" onClick={closeSidebar}>
                <Shield size={17} />
                <span>User Accounts</span>
              </NavLink>
            </div>
          )}
        </nav>

        {/* User Footer Profile */}
        <div className="ff-sidebar-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.65rem' }}>
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                backgroundColor: '#0284c7',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.85rem',
              }}
            >
              {user?.fullName?.charAt(0) || 'U'}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  color: '#f8fafc',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {user?.fullName}
              </div>
              <span
                className="ff-pill ff-pill-primary"
                style={{ fontSize: '0.65rem', padding: '1px 6px', marginTop: '2px', display: 'inline-block' }}
              >
                {user?.role}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link
              to="/profile"
              onClick={closeSidebar}
              className="ff-btn ff-btn-secondary"
              style={{
                flex: 1,
                padding: '0.35rem 0.5rem',
                fontSize: '0.75rem',
                backgroundColor: 'rgba(255,255,255,0.08)',
                color: '#cbd5e1',
                border: 'none',
              }}
            >
              Profile
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="ff-btn ff-btn-secondary"
              style={{
                padding: '0.35rem 0.5rem',
                fontSize: '0.75rem',
                backgroundColor: 'rgba(239,68,68,0.15)',
                color: '#fca5a5',
                border: 'none',
              }}
            >
              <LogOut size={13} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="ff-main-workspace">
        {/* Top Navigation Bar */}
        <header className="ff-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button
              type="button"
              className="ff-mobile-toggle"
              onClick={() => setSidebarOpen(true)}
              style={{ color: '#0f172a', border: '1px solid #e2e8f0' }}
            >
              <Menu size={18} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: '#10b981',
                  display: 'inline-block',
                }}
              />
              <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>
                Live Cloud Sync
              </span>
            </div>
          </div>

          {/* Quick Tracking Search Bar */}
          <form onSubmit={handleQuickTrack} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ position: 'relative' }}>
              <Search
                size={14}
                style={{
                  position: 'absolute',
                  left: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#94a3b8',
                }}
              />
              <input
                type="text"
                placeholder="Quick Track ID..."
                value={searchTracking}
                onChange={(e) => setSearchTracking(e.target.value)}
                style={{
                  padding: '0.4rem 0.75rem 0.4rem 2rem',
                  fontSize: '0.825rem',
                  borderRadius: '6px',
                  border: '1px solid #e2e8f0',
                  width: '180px',
                  textTransform: 'uppercase',
                }}
              />
            </div>
          </form>
        </header>

        {/* Main Content Area */}
        <main className="ff-page-container">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

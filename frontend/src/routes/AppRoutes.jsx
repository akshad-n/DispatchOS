import { Navigate, Route, Routes } from 'react-router-dom';
import { MainLayout } from '../layouts/MainLayout';
import { LandingPage } from '../pages/LandingPage';
import { SystemStatusPage } from '../pages/SystemStatusPage';
import { PlaceholderPage } from '../pages/PlaceholderPage';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { DashboardPage } from '../pages/DashboardPage';
import { ProfilePage } from '../pages/ProfilePage';
import { VehicleListPage } from '../pages/VehicleListPage';
import { VehicleDetailPage } from '../pages/VehicleDetailPage';
import { DriverListPage } from '../pages/DriverListPage';
import { DriverDetailPage } from '../pages/DriverDetailPage';
import { CustomerListPage } from '../pages/CustomerListPage';
import { CustomerDetailPage } from '../pages/CustomerDetailPage';
import { ShipmentListPage } from '../pages/ShipmentListPage';
import { ShipmentBookingPage } from '../pages/ShipmentBookingPage';
import { ShipmentDetailPage } from '../pages/ShipmentDetailPage';
import { PublicTrackingPage } from '../pages/PublicTrackingPage';
import { DriverDeliveriesPage } from '../pages/DriverDeliveriesPage';
import { UserManagementPage } from '../pages/UserManagementPage';
import { MaintenancePage } from '../pages/MaintenancePage';
import { ExpensesPage } from '../pages/ExpensesPage';
import { ReportsPage } from '../pages/ReportsPage';
import { CustomerInvoicesPage } from '../pages/CustomerInvoicesPage';
import { ProtectedRoute } from '../components/ProtectedRoute';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/status" element={<SystemStatusPage />} />
        <Route path="/track" element={<PublicTrackingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Authenticated Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        {/* Shipment Routes */}
        <Route
          path="/shipments"
          element={
            <ProtectedRoute>
              <ShipmentListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/shipments/book"
          element={
            <ProtectedRoute allowedRoles={['CUSTOMER', 'ADMIN', 'MANAGER']}>
              <ShipmentBookingPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/shipments/:id"
          element={
            <ProtectedRoute>
              <ShipmentDetailPage />
            </ProtectedRoute>
          }
        />

        {/* Vehicle Management Routes */}
        <Route
          path="/vehicles"
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER', 'DRIVER']}>
              <VehicleListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/vehicles/:id"
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER', 'DRIVER']}>
              <VehicleDetailPage />
            </ProtectedRoute>
          }
        />

        {/* Driver Management Routes */}
        <Route
          path="/driver/deliveries"
          element={
            <ProtectedRoute allowedRoles={['DRIVER', 'ADMIN']}>
              <DriverDeliveriesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/drivers"
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER']}>
              <DriverListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/drivers/:id"
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER']}>
              <DriverDetailPage />
            </ProtectedRoute>
          }
        />

        {/* Customer Management Routes */}
        <Route
          path="/customers"
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER']}>
              <CustomerListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customers/:id"
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER']}>
              <CustomerDetailPage />
            </ProtectedRoute>
          }
        />

        {/* Maintenance, Expenses & Analytics Routes */}
        <Route
          path="/maintenance"
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER']}>
              <MaintenancePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/expenses"
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER', 'DRIVER']}>
              <ExpensesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER']}>
              <ReportsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/invoices"
          element={
            <ProtectedRoute allowedRoles={['CUSTOMER', 'ADMIN', 'MANAGER']}>
              <CustomerInvoicesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/invoices"
          element={
            <ProtectedRoute allowedRoles={['CUSTOMER', 'ADMIN', 'MANAGER']}>
              <CustomerInvoicesPage />
            </ProtectedRoute>
          }
        />

        {/* System Administration Routes */}
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <UserManagementPage />
            </ProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

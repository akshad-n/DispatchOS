import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

describe('Frontend Role-Based Navigation & Route Guards', () => {
  const ROUTE_PERMISSIONS = {
    '/dashboard': ['ADMIN', 'MANAGER', 'DRIVER', 'CUSTOMER'],
    '/admin/users': ['ADMIN'],
    '/vehicles': ['ADMIN', 'MANAGER', 'DRIVER'],
    '/drivers': ['ADMIN', 'MANAGER'],
    '/customers': ['ADMIN', 'MANAGER'],
    '/maintenance': ['ADMIN', 'MANAGER'],
    '/expenses': ['ADMIN', 'MANAGER', 'DRIVER'],
    '/reports': ['ADMIN', 'MANAGER'],
    '/shipments/book': ['CUSTOMER', 'ADMIN', 'MANAGER'],
    '/driver/deliveries': ['DRIVER', 'ADMIN'],
    '/invoices': ['CUSTOMER', 'ADMIN', 'MANAGER'],
  };

  const isRouteAllowed = (path, userRole, isAuthenticated) => {
    if (!isAuthenticated) return false;
    const allowed = ROUTE_PERMISSIONS[path];
    if (!allowed) return true;
    return allowed.includes(userRole);
  };

  it('NAV-01: Unauthenticated visitors cannot access protected routes', () => {
    assert.equal(isRouteAllowed('/dashboard', 'ADMIN', false), false);
    assert.equal(isRouteAllowed('/vehicles', 'DRIVER', false), false);
  });

  it('NAV-02: ADMIN has universal access across all modules', () => {
    for (const path of Object.keys(ROUTE_PERMISSIONS)) {
      assert.equal(isRouteAllowed(path, 'ADMIN', true), true, `Admin should access ${path}`);
    }
  });

  it('NAV-03: CUSTOMER can book shipments and view invoices but cannot access maintenance/fleet', () => {
    assert.equal(isRouteAllowed('/shipments/book', 'CUSTOMER', true), true);
    assert.equal(isRouteAllowed('/invoices', 'CUSTOMER', true), true);
    assert.equal(isRouteAllowed('/maintenance', 'CUSTOMER', true), false);
    assert.equal(isRouteAllowed('/admin/users', 'CUSTOMER', true), false);
  });

  it('NAV-04: DRIVER can access deliveries and log expenses but not user management', () => {
    assert.equal(isRouteAllowed('/driver/deliveries', 'DRIVER', true), true);
    assert.equal(isRouteAllowed('/expenses', 'DRIVER', true), true);
    assert.equal(isRouteAllowed('/admin/users', 'DRIVER', true), false);
  });
});

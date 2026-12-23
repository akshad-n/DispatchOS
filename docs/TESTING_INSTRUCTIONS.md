# FleetFlow Testing & Quality Assurance Guide

This document describes the testing architecture and steps to execute automated test suites across both the Spring Boot backend and the React frontend.

---

## 1. Backend Testing

The backend test suite is constructed using **JUnit 5**, **Mockito**, **Spring Boot Test**, and **MockMvc**, with an isolated **H2 in-memory PostgreSQL-mode database** executing all 7 Flyway schema migrations.

### Running Backend Tests
```bash
cd backend
./mvnw clean test
```
*(On Windows: `.\mvnw.cmd clean test`)*

### Test Suites Overview

| Test Suite | Scope | Validations |
|---|---|---|
| `AuthControllerTest` | Authentication & Security | Login, Registration, JWT generation, User profile, Password hashing |
| `HealthControllerTest` | Smoke & Infrastructure | Database connectivity, health check envelope |
| `VehicleDriverCustomerIntegrationTest` | Fleet Management | Vehicle CRUD, Driver licensing validation, Customer directory |
| `ShipmentAssignmentIntegrationTest` | Logistics Dispatch | Booking creation, approval workflow, capacity validation, licence expiry prevention |
| `TrackingDeliveryIntegrationTest` | Operations & Workflows | 7-stage workflow transitions, status invariant checks, delivery auto-freeing |
| `Phase6FrontendIntegrationTest` | Administration | User creation, role modifications, maintenance, expense logging |
| `Phase7FinancialAnalyticsIntegrationTest` | Financials & Analytics | Invoice creation, server-side PDF generation (`%PDF-` byte check), payment recording |
| `SecurityAuthorizationExceptionIntegrationTest` | Security Boundaries | 401 Unauthorized, 403 Forbidden role denials, 400 Bad Request validation, 404 Not Found |
| `FinancialCalculationUnitTest` | Unit Calculations | Shipping tariff calculator, zero-weight handling, vehicle utilization rate math |

---

## 2. Frontend Testing

The frontend test suite uses the **Node.js Native Test Runner** (`node --test`), delivering sub-second test execution without complex Babel/Jest polyfills.

### Running Frontend Tests
```bash
cd frontend
npm test
```

### Running Linter & Production Build
```bash
cd frontend
npm run lint
npm run build
```

### Frontend Test Suites Overview

| Suite | File | Tests Covered |
|---|---|---|
| **Authentication** | `tests/auth.test.js` | Login & register schema validation, email regex, token header injection |
| **Role Navigation** | `tests/navigation.test.js` | Protected route permissions matrix (`ADMIN`, `MANAGER`, `DRIVER`, `CUSTOMER`) |
| **Forms** | `tests/forms.test.js` | Shipment booking validation, maintenance scheduling constraint checking |
| **Formatters** | `tests/formatters.test.js` | Currency formatting, ISO date formatting, status badge classes |
| **Search & Filters** | `tests/searchFilters.test.js` | Vehicle registration query filters, status & vehicle type predicates |
| **Dashboard** | `tests/dashboard.test.js` | Net profit margin computation, division-by-zero utilization protection |
| **Tracking Privacy** | `tests/tracking.test.js` | Public tracking telemetry sanitization (ensuring no customer PII leakage) |
| **Error Handling** | `tests/errorStates.test.js` | API error envelope extraction, network fallback messaging |

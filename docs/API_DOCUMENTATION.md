# FleetFlow REST API Documentation

## Base URL
- Production: `https://fleetflow.local/api` (or `http://localhost/api`)
- Local Dev: `http://localhost:8080/api`

## Authentication
FleetFlow uses stateless JWT tokens. Protected requests must include the header:
```
Authorization: Bearer <jwt_access_token>
```

---

## 1. Authentication Endpoints (`/api/auth`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register new customer account |
| `POST` | `/api/auth/login` | Public | Authenticate user & retrieve JWT token |
| `POST` | `/api/auth/logout` | Authenticated | Revoke token and invalidate session |
| `GET` | `/api/auth/me` | Authenticated | Get current authenticated user profile |
| `PUT` | `/api/auth/profile` | Authenticated | Update user full name, phone number |

### Login Request Example
```json
POST /api/auth/login
{
  "email": "admin@fleetflow.local",
  "password": "Admin@FleetFlow2026"
}
```

### Login Response Example
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "user": {
      "id": 1,
      "fullName": "FleetFlow Administrator",
      "email": "admin@fleetflow.local",
      "role": "ADMIN"
    }
  }
}
```

---

## 2. Vehicle Management Endpoints (`/api/vehicles`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/vehicles` | `ADMIN`, `MANAGER` | Add a new commercial vehicle |
| `GET` | `/api/vehicles` | `ADMIN`, `MANAGER`, `DRIVER` | List vehicles with filters (`status`, `vehicleType`, `search`) |
| `GET` | `/api/vehicles/{id}` | `ADMIN`, `MANAGER`, `DRIVER` | Get vehicle details |
| `PUT` | `/api/vehicles/{id}` | `ADMIN`, `MANAGER` | Update vehicle specifications |
| `DELETE` | `/api/vehicles/{id}` | `ADMIN` | Deactivate/remove vehicle |

---

## 3. Driver Management Endpoints (`/api/drivers`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/drivers` | `ADMIN`, `MANAGER` | Register driver profile |
| `GET` | `/api/drivers` | `ADMIN`, `MANAGER` | List drivers with filters (`status`, `search`) |
| `GET` | `/api/drivers/{id}` | `ADMIN`, `MANAGER` | Get driver details |
| `PUT` | `/api/drivers/{id}` | `ADMIN`, `MANAGER` | Update driver profile & availability |

---

## 4. Customer Management Endpoints (`/api/customers`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/customers` | `ADMIN`, `MANAGER` | Create customer profile |
| `GET` | `/api/customers` | `ADMIN`, `MANAGER` | List all registered customers |
| `GET` | `/api/customers/{id}` | `ADMIN`, `MANAGER` | Get customer profile & shipment history |

---

## 5. Shipment Management & Dispatch (`/api/shipments`, `/api/assignments`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/shipments` | `CUSTOMER`, `ADMIN`, `MANAGER` | Book a new freight shipment |
| `GET` | `/api/shipments` | Authenticated | List shipments (Customer sees own; Admin/Manager sees all) |
| `GET` | `/api/shipments/{id}` | Authenticated | Get shipment details |
| `PUT` | `/api/shipments/{id}/approval` | `MANAGER`, `ADMIN` | Approve or reject booked shipment |
| `POST` | `/api/assignments` | `MANAGER`, `ADMIN` | Assign driver & vehicle with capacity check |
| `PUT` | `/api/assignments/{id}/reassign` | `MANAGER`, `ADMIN` | Reassign shipment to alternative driver/vehicle |

---

## 6. Tracking & Telemetry (`/api/tracking`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/tracking/{trackingNumber}` | Public | Public sanitized tracking info (no customer PII) |
| `GET` | `/api/tracking/shipments/{shipmentId}` | Authenticated | Complete tracking audit history |
| `POST` | `/api/tracking/events` | `DRIVER`, `ADMIN` | Post telemetry GPS coordinates and workflow status update |

---

## 7. Financial Invoices & Payments (`/api/invoices`, `/api/payments`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/invoices` | `ADMIN`, `MANAGER` | Create invoice |
| `GET` | `/api/invoices` | Authenticated | List invoices with date & status filters |
| `GET` | `/api/invoices/{id}` | Authenticated | Get invoice details |
| `GET` | `/api/invoices/{id}/pdf` | Authenticated | **Download server-side binary PDF invoice** |
| `PUT` | `/api/invoices/{id}/pay` | Authenticated | Settle invoice to `PAID` status |
| `POST` | `/api/payments` | Authenticated | Record payment with transaction reference (`TXN-...`) |
| `GET` | `/api/payments` | `ADMIN`, `MANAGER` | Audit transaction history |

---

## 8. Analytics & Maintenance (`/api/analytics`, `/api/maintenance`, `/api/expenses`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/analytics/dashboard` | Authenticated | High-level operations summary |
| `GET` | `/api/analytics/financial` | `ADMIN`, `MANAGER` | Financial margins & category breakdown (`7d`, `30d`, `90d`, `1y`) |
| `GET` | `/api/analytics/utilization` | `ADMIN`, `MANAGER` | Fleet capacity utilization percentage |
| `GET` | `/api/analytics/driver-performance`| `ADMIN`, `MANAGER` | Driver trip completion scores & success rate |
| `GET` | `/api/maintenance/upcoming` | `ADMIN`, `MANAGER` | Vehicle maintenance due within N days |
| `GET` | `/api/expenses/by-category` | `ADMIN`, `MANAGER` | Operating expense distribution |

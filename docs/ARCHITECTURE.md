# FleetFlow Architecture Overview

## 1. System Overview

FleetFlow is built on a decoupled, layered client-server architecture designed for high availability, transaction isolation, and secure enterprise logistics operations.

```mermaid
graph TD
    subgraph Client Layer
        Browser[Modern Web Browser]
        Mobile[Mobile Devices]
    end

    subgraph Presentation & Gateway
        Nginx[Nginx Reverse Proxy :80]
        SPA[React 19 Vite Single Page App]
    end

    subgraph Application Layer - Spring Boot 3.5.7
        SecFilter[Spring Security & JWT Filter]
        REST[REST Controllers]
        Service[Business Service Layer]
        Calc[Shipping & Analytics Calculators]
        PDF[OpenPDF Document Engine]
        Repo[Spring Data JPA Repositories]
    end

    subgraph Data & Storage Layer
        Postgres[(PostgreSQL 16 Database)]
        Flyway[Flyway Migration Engine V1-V7]
    end

    Browser & Mobile --> Nginx
    Nginx -->|Static Assets| SPA
    Nginx -->|API Calls /api/*| SecFilter
    SecFilter --> REST
    REST --> Service
    Service --> Calc
    Service --> PDF
    Service --> Repo
    Repo --> Postgres
    Flyway -.->|Executes Migrations| Postgres
```

---

## 2. Layered Responsibilities

### Presentation Layer (React 19 + Vite)
- **Component Model**: Functional components with hooks (`useState`, `useEffect`, `useCallback`, `useMemo`).
- **Context State**: `AuthContext` manages token lifecycle, user credentials, and active roles. `ToastContext` delivers non-blocking toasts.
- **Routing & Guards**: React Router DOM v7 with `ProtectedRoute` evaluating `allowedRoles`.
- **Visualization**: Recharts components rendering interactive Area, Bar, and Pie charts.

### API Gateway & Security Layer
- **Reverse Proxy**: Nginx forwards `/api/` traffic to the backend, sets proxy headers, and enforces Gzip compression and security headers (`X-Frame-Options`, `X-XSS-Protection`).
- **Stateless JWT**: `JwtAuthenticationFilter` intercepts requests, extracts Bearer tokens, validates HMAC-SHA256 signatures, and checks `revoked_tokens`.
- **CORS Management**: Configurable allowed origins (`http://localhost`, `http://localhost:5173`, etc.) with credential support.

### Business & Service Layer
- **Transactional Integrity**: All multi-step domain mutations (`@Transactional`) enforce atomic execution (e.g., driver/vehicle assignment verification, delivery confirmation, and invoice creation).
- **Domain State Machines**: Permitted status transitions are strictly guarded in Java enum matrices (`ShipmentStatus`, `VehicleStatus`, `DriverAvailability`).

### Data Persistence Layer
- **Spring Data JPA**: Specification-based filtering, avoiding N+1 queries through appropriate fetching.
- **Flyway Migrations**: Incremental, repeatable SQL migrations (`V1` through `V7`) ensuring zero-downtime schema upgrades.

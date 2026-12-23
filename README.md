# DispatchOS — Smart Logistics & Fleet Management System

[![Spring Boot 3.5.7](https://img.shields.io/badge/Spring%20Boot-3.5.7-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![Java 17+](https://img.shields.io/badge/Java-17%2B-orange.svg)](https://www.oracle.com/java/)
[![React 19](https://img.shields.io/badge/React-19.1.0-blue.svg)](https://react.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue.svg)](https://www.postgresql.org/)
[![Flyway](https://img.shields.io/badge/Flyway-V7-red.svg)](https://flywaydb.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED.svg)](https://www.docker.com/)

**DispatchOS** *(originally built as FleetFlow — backend package `com.fleetflow` and database defaults retain that identifier)* is a full-stack smart logistics and fleet management platform engineered with Spring Boot 3, PostgreSQL, Flyway, and React 19. It delivers end-to-end operational visibility, real-time shipment tracking, vehicle lifecycle management, driver dispatch, maintenance scheduling, and financial analytics.

---

## Key Features

- **Role-Based Access Control (RBAC)**: Segregated portals for `ADMIN`, `MANAGER`, `DRIVER`, and `CUSTOMER`.
- **Stateless JWT Security**: JJWT 0.12.6 token generation with database-backed token revocation on logout.
- **Commercial Fleet Management**: Capacity-checked vehicles, fuel tracking, odometer logging, and maintenance alerts.
- **Driver Dispatch & Verification**: Licence expiry enforcement, active duty status, and conflict-free assignment locks.
- **7-Stage Shipment Workflow**: `BOOKED` &rarr; `APPROVED` &rarr; `ASSIGNED` &rarr; `PICKED_UP` &rarr; `IN_TRANSIT` &rarr; `OUT_FOR_DELIVERY` &rarr; `DELIVERED`.
- **Public Privacy-Preserving Tracking**: Real-time timeline visualization via `/api/tracking/{trackingNumber}` without exposing customer PII.
- **Financial Operations & Invoicing**: Automated billing with server-side PDF invoice generation via OpenPDF, and payment audit tracking.
- **Executive Analytics**: Recharts-powered interactive dashboards calculating fleet utilization, driver reliability scores, and operating profit margins.
- **Containerized Deployment**: Packaged with Docker, Nginx reverse proxy, and automated Flyway schema migrations.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Backend** | Spring Boot 3.5.7, Java 17+, Spring Data JPA, Spring Security, OpenPDF 2.0.3, Flyway, Hibernate |
| **Database** | PostgreSQL 16 (Production/Docker), H2 (Local dev & integration testing) |
| **Frontend** | React 19.1.0, Vite 6, React Router DOM v7, Axios, Lucide React, Recharts |
| **Testing** | JUnit 5, Mockito, Spring Boot Test, MockMvc, Node.js Native Test Runner |
| **DevOps** | Docker, Docker Compose, Nginx, Alpine Linux |

---

## Quick Start (Docker Compose)

The easiest way to run the entire DispatchOS stack (PostgreSQL + Spring Boot + React + Nginx):

```bash
# 1. Clone repository & navigate to root
git clone https://github.com/akshad-n/DispatchOS.git
cd DispatchOS

# 2. Launch all services
docker compose up -d --build
```

Access the applications:
- **Frontend SPA**: [http://localhost](http://localhost) (also mapped to [http://localhost:5173](http://localhost:5173))
- **Backend REST API**: [http://localhost:8080/api](http://localhost:8080/api)
- **API Health Check**: [http://localhost:8080/api/health](http://localhost:8080/api/health)

### Default Seed Credentials (Local Demo)

| Role | Email | Password |
|---|---|---|
| **ADMIN** | `admin@fleetflow.local` | `Admin@FleetFlow2026` |
| **DRIVER** (2 demo drivers) | `marcus.driver@fleetflow.local`, `elena.driver@fleetflow.local` | `Password@123` |
| **MANAGER** | *Create via Admin User Management* | User Defined |
| **CUSTOMER** | *Register on Landing Page* | User Defined |

> **Before deploying publicly:** Override `POSTGRES_PASSWORD`, `JWT_SECRET`, and `SEED_ADMIN_PASSWORD`, set `SEED_ADMIN_ENABLED=false` (to skip demo seeding) and `JWT_COOKIE_SECURE=true` behind HTTPS, and restrict/harden ownership checks on invoice, payment, shipment, expense, and tracking endpoints.

---

## Local Development Setup

### Backend (Spring Boot)
```bash
cd backend
./mvnw clean spring-boot:run
```
*(On Windows: `.\mvnw.cmd clean spring-boot:run`)*

### Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```

---

## Documentation Index

Engineering guides and API references in [`docs/`](docs/):

1. [Architecture Overview](docs/ARCHITECTURE.md)
2. [Database ERD & Schema](docs/DATABASE_ERD.md)
3. [REST API Documentation](docs/API_DOCUMENTATION.md)
4. [Installation & Setup Guide](docs/INSTALLATION_GUIDE.md)
5. [Environment Configuration Guide](docs/ENVIRONMENT_SETUP.md)
6. [Postman Collection](docs/FleetFlow_API_Postman_Collection.json)
7. [Testing Instructions & Verification](docs/TESTING_INSTRUCTIONS.md)
8. [Comprehensive User Manual](docs/USER_MANUAL.md)

---

## License

DispatchOS is released under the **MIT License**.

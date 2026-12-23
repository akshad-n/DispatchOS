# FleetFlow — Smart Logistics & Fleet Management System

[![Spring Boot 3.5.7](https://img.shields.io/badge/Spring%20Boot-3.5.7-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![Java 17+](https://img.shields.io/badge/Java-17%2B-orange.svg)](https://www.oracle.com/java/)
[![React 19](https://img.shields.io/badge/React-19.1.0-blue.svg)](https://react.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue.svg)](https://www.postgresql.org/)
[![Flyway](https://img.shields.io/badge/Flyway-V7-red.svg)](https://flywaydb.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED.svg)](https://www.docker.com/)

**FleetFlow** is an enterprise-grade smart logistics and fleet management platform engineered with Spring Boot 3, PostgreSQL, Flyway, and React 19. It delivers end-to-end operational visibility, real-time shipment tracking, vehicle lifecycle management, driver dispatch, maintenance scheduling, and financial analytics.

---

## Key Features

- **Role-Based Access Control (RBAC)**: Segregated portals for `ADMIN`, `MANAGER`, `DRIVER`, and `CUSTOMER`.
- **Stateless JWT Security**: JJWT 0.12.6 token generation with database-backed token revocation on logout.
- **Commercial Fleet Management**: Capacity-checked vehicles, fuel tracking, odometer logging, and maintenance alerts.
- **Driver Dispatch & Verification**: Licence expiry enforcement, active duty status, and conflict-free assignment locks.
- **7-Stage Shipment Workflow**: `BOOKED` &rarr; `APPROVED` &rarr; `ASSIGNED` &rarr; `PICKED_UP` &rarr; `IN_TRANSIT` &rarr; `OUT_FOR_DELIVERY` &rarr; `DELIVERED`.
- **Public Privacy-Preserving Tracking**: Real-time telemetry and timeline visualization without exposing customer PII.
- **Financial Operations & Invoicing**: Automated billing with server-side PDF invoice generation via OpenPDF, and payment audit tracking.
- **Executive Analytics**: Recharts-powered interactive dashboards calculating fleet utilization, driver reliability scores, and operating profit margins.
- **Production-Ready Deployment**: Containerized with Docker, Nginx reverse proxy, and automated Flyway schema migrations.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Backend** | Spring Boot 3.5.7, Java 17+, Spring Data JPA, Spring Security, OpenPDF 2.0.3, Flyway 10, Hibernate |
| **Database** | PostgreSQL 16 (Production/Dev), H2 in-memory (Integration Testing) |
| **Frontend** | React 19.1.0, Vite 6.4.6, React Router DOM v7, Axios, Lucide React, Recharts |
| **Testing** | JUnit 5, Mockito, Spring Boot Test, MockMvc, Node.js Native Test Runner |
| **DevOps** | Docker, Docker Compose, Nginx, Alpine Linux |

---

## Quick Start (Docker Compose)

The easiest way to run the entire FleetFlow stack (PostgreSQL + Spring Boot + React + Nginx):

```bash
# 1. Clone repository & navigate to root
cd "intership project"

# 2. Launch all services
docker compose up -d --build
```

Access the applications:
- **Frontend SPA**: [http://localhost](http://localhost) (or [http://localhost:5173](http://localhost:5173))
- **Backend REST API**: [http://localhost:8080/api](http://localhost:8080/api)
- **API Health Check**: [http://localhost:8080/api/health](http://localhost:8080/api/health)

### Default Seed Credentials

| Role | Email | Password |
|---|---|---|
| **ADMIN** | `admin@fleetflow.local` | `Admin@FleetFlow2026` |
| **MANAGER** | *Create via Admin User Management* | User Defined |
| **DRIVER** | *Create via Admin or Driver Registration* | User Defined |
| **CUSTOMER** | *Register on Landing Page* | User Defined |

---

## Local Development Setup

### Backend (Spring Boot)
```bash
cd backend
./mvnw clean spring-boot:run
```

### Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```

---

## Documentation Index

Comprehensive engineering guides and academic reports are available in the [`docs/`](file:///c:/Users/USER/OneDrive/Desktop/intership%20project/docs) directory:

1. [Architecture Overview](file:///c:/Users/USER/OneDrive/Desktop/intership%20project/docs/ARCHITECTURE.md)
2. [Database ERD & Schema](file:///c:/Users/USER/OneDrive/Desktop/intership%20project/docs/DATABASE_ERD.md)
3. [REST API Documentation](file:///c:/Users/USER/OneDrive/Desktop/intership%20project/docs/API_DOCUMENTATION.md)
4. [Installation & Setup Guide](file:///c:/Users/USER/OneDrive/Desktop/intership%20project/docs/INSTALLATION_GUIDE.md)
5. [Environment Configuration Guide](file:///c:/Users/USER/OneDrive/Desktop/intership%20project/docs/ENVIRONMENT_SETUP.md)
6. [Postman Collection](file:///c:/Users/USER/OneDrive/Desktop/intership%20project/docs/FleetFlow_API_Postman_Collection.json)
7. [Testing Instructions & Verification](file:///c:/Users/USER/OneDrive/Desktop/intership%20project/docs/TESTING_INSTRUCTIONS.md)
8. [Comprehensive User Manual](file:///c:/Users/USER/OneDrive/Desktop/intership%20project/docs/USER_MANUAL.md)
9. [FleetFlow Internship Report Ready-for-Overleaf Package (ZIP)](file:///c:/Users/USER/OneDrive/Desktop/intership%20project/docs/FleetFlow_Internship_Report_Overleaf.zip)
10. [FleetFlow LaTeX Internship Report Source](file:///c:/Users/USER/OneDrive/Desktop/intership%20project/docs/internship_report/FleetFlow_Internship_Report.tex)
11. [Original Internship Report Archive (ZIP)](file:///c:/Users/USER/OneDrive/Desktop/intership%20project/docs/Internship_Report_Updated%20(2).zip)
12. [FullStack Java Syllabus (PDF)](file:///c:/Users/USER/OneDrive/Desktop/intership%20project/docs/FULLSTACK_JAVA_Syllabus.pdf)

---

## License

FleetFlow is released under the **MIT License**.

# FleetFlow Installation & Setup Guide

This guide details the procedures to run FleetFlow locally on your development workstation or deploy it using Docker.

---

## Prerequisites

Ensure your host system meets the following prerequisites:
- **Operating System**: Windows 10/11, macOS, or Linux
- **Java**: OpenJDK 17 or higher (`java -version`)
- **Maven**: 3.8+ (or use included `mvnw` wrapper)
- **Node.js**: v20 or v24 (`node -v`)
- **NPM**: 10+ (`npm -v`)
- **PostgreSQL**: Version 15 or 16 (`psql -V`)
- **Docker & Docker Compose** (Optional, for containerized run)

---

## Method 1: Docker Compose (Recommended)

Running FleetFlow with Docker Compose automatically starts PostgreSQL, runs Flyway migrations, compiles the Spring Boot backend, and serves the React frontend through Nginx.

```bash
# 1. Clone repository & navigate to root
git clone https://github.com/akshad-n/DispatchOS.git
cd DispatchOS

# 2. Start all services
docker compose up -d --build

# 3. Check running status
docker compose ps
```

The system will be live at:
- Frontend: `http://localhost`
- Backend API: `http://localhost:8080/api`

---

## Method 2: Manual Local Development Setup

### Step 1: Configure PostgreSQL Database
Log in to PostgreSQL and create the database:
```sql
CREATE DATABASE fleetflow_db;
CREATE USER fleetflow_admin WITH ENCRYPTED PASSWORD 'FleetFlowSecurePassword2026';
GRANT ALL PRIVILEGES ON DATABASE fleetflow_db TO fleetflow_admin;
ALTER DATABASE fleetflow_db OWNER TO fleetflow_admin;
```

### Step 2: Start Spring Boot Backend
```bash
cd backend

# Execute Flyway migrations and run application
./mvnw clean spring-boot:run
```
*(On Windows PowerShell, run: `.\mvnw.cmd clean spring-boot:run`)*

The backend will start on port `8080`. Verify health at:
[http://localhost:8080/api/health](http://localhost:8080/api/health)

### Step 3: Start React Frontend
Open a separate terminal:
```bash
cd frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev
```

The frontend will start at [http://localhost:5173](http://localhost:5173).

---

## Verification Checklist

1. Open [http://localhost:5173/status](http://localhost:5173/status) to verify database and backend connectivity.
2. Log in using `admin@fleetflow.local` / `Admin@FleetFlow2026`.
3. Check the Admin Dashboard to verify live telemetry cards and navigation bars.

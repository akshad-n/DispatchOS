# FleetFlow Environment Configuration Guide

FleetFlow utilizes Spring Boot externalized configuration, environment variables, and Vite client variables to support multi-environment setups.

---

## Environment Variables Reference

| Variable | Description | Default (Dev) | Production Recommendation |
|---|---|---|---|
| `SERVER_PORT` | HTTP port for backend service | `8080` | `8080` |
| `SPRING_PROFILES_ACTIVE` | Spring Boot active profile | `dev` | `prod` |
| `DB_URL` | JDBC URL for PostgreSQL | `jdbc:postgresql://localhost:5432/fleetflow_db` | `jdbc:postgresql://postgres:5432/fleetflow_db` |
| `DB_USERNAME` | Database username | `postgres` | `fleetflow_admin` |
| `DB_PASSWORD` | Database password | `postgres` | *Secure randomized secret* |
| `JWT_SECRET` | 256-bit secret key for HMAC-SHA | `404E6352...` | *Custom 64-char hex secret* |
| `JWT_EXPIRATION_MS` | JWT validity duration in ms | `86400000` (24h) | `86400000` |
| `JWT_COOKIE_SECURE` | Enable HttpOnly Secure cookie flag | `false` | `true` (requires HTTPS) |
| `CORS_ALLOWED_ORIGINS` | Comma-delimited origins permitted | `http://localhost:5173` | `https://fleetflow.com,http://localhost` |
| `SEED_ADMIN_ENABLED` | Run admin account seeder on startup | `true` | `false` (after initial bootstrap) |
| `SEED_ADMIN_EMAIL` | Initial admin account email | `admin@fleetflow.local` | Custom admin email |
| `SEED_ADMIN_PASSWORD` | Initial admin account password | `Admin@FleetFlow2026` | Custom strong password |

---

## Spring Boot Profiles

### 1. `dev` (Default Profile)
- Database: Local PostgreSQL or H2
- Hibernate SQL logging: `DEBUG` / `format_sql: true`
- DDL auto validation: `validate`
- Flyway migrations enabled

### 2. `test` (`application-test.yml`)
- Database: H2 in-memory (`jdbc:h2:mem:fleetflow_test;MODE=PostgreSQL`)
- Flyway migrations enabled (validating all V1-V7 migrations)
- Fast execution for MockMvc test suites

### 3. `prod` (`application-prod.yml`)
- HikariCP connection pool tuned (20 max connections, 5 min idle)
- SQL logging disabled for performance
- Strict CORS validation
- Forwarded headers enabled for reverse proxy support

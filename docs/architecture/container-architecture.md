# Container Architecture — Three-Tier Task Manager

**Project:** Three-Tier Task Manager
**Stage:** Stage 2 — Containerization & Cloud Deployment
**Component:** Docker Container Environment
**Image Registry:** Docker Hub (`tessyokoloani`)

---

## 1. Purpose

This document describes the containerized architecture of the Three-Tier Task Manager at Stage 2. The application has been extended from local development to a fully containerized environment using Docker and Docker Compose, with images pushed to Docker Hub for deployment.

---

## 2. Architecture Overview

The application maintains the same three-tier architecture as Stage 1, now containerized:

```text
User (Browser)
  ↓
Frontend Container (React + Vite, port 5173)
  ↓ HTTP Requests
Backend Container (Node.js + Express, port 3000)
  ↓ Database Queries
MySQL Container (MySQL 8.4, port 3306)
```

Each tier runs in its own Docker container, orchestrated by Docker Compose. The containers communicate over a user-defined bridge network (`three-tier-network`).

---

## 3. Container Composition

### Frontend Container

| Property | Value |
|----------|-------|
| Image | `tessyokoloani/three-tier-frontend:latest` |
| Base | `node:22-alpine` |
| Port | `5173` |
| Command | `npm run dev -- --host 0.0.0.0` |
| Build Context | `./three-tier-task-manager/frontend` |

### Backend Container

| Property | Value |
|----------|-------|
| Image | `tessyokoloani/three-tier-backend:latest` |
| Base | `node:22-alpine` |
| Port | `3000` |
| Command | `node src/server.js` |
| Build Context | `./three-tier-task-manager/backend` |
| Environment | `./three-tier-task-manager/backend/.env` |

### MySQL Container

| Property | Value |
|----------|-------|
| Image | `mysql:8.4` |
| Port | Internal only (not published to host) |
| Health Check | `mysqladmin ping` |
| Volume | `mysql_data:/var/lib/mysql` |
| Init Script | `./three-tier-task-manager/database/schema.sql` |

---

## 4. Network Architecture

All containers connect to the `three-tier-network` user-defined bridge network. Docker's embedded DNS provides service-name resolution — the backend connects to MySQL via the service name `mysql` rather than an IP address.

The MySQL database is **not published to the host**. It is only accessible to other containers on the same network.

See `docs/architecture/docker-networking.md` for full networking details.

---

## 5. Persistent Storage

The `mysql_data` named volume persists database data across container restarts and recreation. The `schema.sql` init script is mounted as a read-only volume for initial database setup.

| Volume | Mount Point | Purpose |
|--------|------------|---------|
| `mysql_data` | `/var/lib/mysql` | Persistent database storage |
| `./database/schema.sql` | `/docker-entrypoint-initdb.d/01-schema.sql` | Initial schema (read-only) |

---

## 6. Health Checks and Dependency Readiness

The MySQL container has a health check that verifies database readiness using the application database account (`task_app`). The backend service depends on `service_healthy` — it will not start until MySQL is ready to accept connections.

```yaml
depends_on:
  mysql:
    condition: service_healthy
```

This ensures the backend does not attempt to connect to a database that is still initializing.

---

## 7. Security Architecture

### Container-Level Security

- Backend runs as non-root user (`USER node`)
- `.env` file excluded from Docker images via `.dockerignore`
- `node_modules` excluded from Docker images
- MySQL not exposed to host network

### Application-Level Security

- JWT authentication on all protected routes
- Input validation at the API layer
- Parameterized SQL queries
- CORS configured to frontend origin only
- Password hashing with bcrypt
- Object-level authorization

### Deployment-Level Security

- Secrets stored in GitHub Secrets (not in source code)
- Environment variables managed via `.env.example` template
- Docker Hub credentials stored as GitHub Actions secrets
- `.env` file excluded from Git via `.gitignore`

---

## 8. CI/CD Pipeline

The project uses GitHub Actions to automate building and pushing Docker images to Docker Hub. The pipeline triggers on push to the `main` branch and on pull requests to `main`.

See `docs/ci-cd/github-actions-pipeline.md` for the complete CI/CD documentation.

---

## 9. Deployment Workflow

1. Code is pushed to the `main` branch of the GitHub repository
2. GitHub Actions triggers the CI/CD pipeline
3. Backend and frontend Docker images are built
4. Images are pushed to Docker Hub (`tessyokoloani/three-tier-backend:latest`, `tessyokoloani/three-tier-frontend:latest`)
5. On any machine with `docker-compose.yml`, run `docker compose up` to deploy the latest images

---

## 10. Prerequisites for Deployment

- Docker and Docker Compose installed
- Docker Hub account (`tessyokoloani`)
- GitHub repository access
- GitHub Secrets configured (`DOCKERHUB_USERNAME`, `DOCKERHUB_TOKEN`)

---

## 11. Key Learning Points

- Containerization separates application tiers into isolated, reproducible units
- Health checks ensure dependency readiness before service startup
- Named volumes persist database data across container lifecycles
- Docker DNS provides stable service-name resolution
- CI/CD pipelines automate image building and deployment
- Security is maintained at every layer: container, application, and deployment

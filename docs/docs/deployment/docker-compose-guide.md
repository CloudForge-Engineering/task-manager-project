# Docker Compose Deployment Guide — Three-Tier Task Manager

**Project:** Three-Tier Task Manager
**Stage:** Stage 2 — Containerization & Cloud Deployment
**Component:** Docker Compose Configuration

---

## 1. Purpose

This guide explains how to deploy the Three-Tier Task Manager using Docker Compose. It covers all aspects of the deployment process from initial setup to running the application.

---

## 2. Prerequisites

Before deploying, ensure the following are installed:

- **Docker** (version 24.0+)
- **Docker Compose** (version 2.0+)
- **Git** (for pulling the repository)

Verify installation:

```bash
docker --version
docker compose version
```

---

## 3. Getting Started

### 3.1 Clone the Repository

```bash
git clone https://github.com/tessyokoloani/three-tier-task-manager.git
cd three-tier-task-manager
```

### 3.2 Configure Environment Variables

A `.env` file at the project root contains all environment variables. Create it from the template:

```bash
cp .env.example .env
```

Edit `.env` with your actual credentials:

```env
PORT=3000
DB_HOST=mysql
DB_PORT=3306
DB_NAME=three_tier_task_manager
DB_USER=task_app
DB_PASSWORD=your_secure_password
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1h
FRONTEND_URL=http://localhost:5173
MYSQL_ROOT_PASSWORD=your_mysql_root_password
MYSQL_PASSWORD=your_mysql_password
```

**Important**: The `DB_HOST` should be `mysql` (the Docker service name), not `localhost`, since the database runs in a separate container.

### 3.3 Docker Hub Login

Ensure you can pull the images from Docker Hub:

```bash
docker login
```

Enter your Docker Hub credentials (`tessyokoloani`).

---

## 4. Docker Compose Configuration

### 4.1 Services Overview

The `docker-compose.yml` defines three services:

```yaml
services:
  mysql:      # Database
  backend:    # Node.js API
  frontend:   # React frontend
```

### 4.2 MySQL Service

```yaml
mysql:
  image: mysql:8.4
  container_name: three-tier-mysql
  restart: unless-stopped
  healthcheck:
    test: ["CMD", "mysqladmin", "ping", "-h", "localhost", "-u", "task_app", "-p$${MYSQL_PASSWORD}"]
    interval: 10s
    timeout: 5s
    retries: 5
    start_period: 30s
```

The MySQL container:
- Uses MySQL 8.4
- Has a health check using the application database account
- Persists data via the `mysql_data` named volume
- Initializes the database using `schema.sql`
- Is **not** published to the host (port 3306 is internal only)

### 4.3 Backend Service

```yaml
backend:
  build:
    context: ./backend
  image: tessyokoloani/three-tier-backend:latest
  container_name: three-tier-backend
  restart: unless-stopped
  ports:
    - "3000:3000"
  depends_on:
    mysql:
      condition: service_healthy
```

The backend container:
- Builds from the `backend/` Dockerfile
- Loads environment variables from the root `.env` file via `${VAR}` substitution
- Starts only after MySQL is healthy
- Exposes port 3000 for API access
- Runs as non-root user

### 4.4 Frontend Service

```yaml
frontend:
  build:
    context: ./frontend
  image: tessyokoloani/three-tier-frontend:latest
  container_name: three-tier-frontend
  restart: unless-stopped
  ports:
    - "5173:5173"
  depends_on:
    - backend
```

The frontend container:
- Builds from the `frontend/` Dockerfile
- Loads environment variables from the root `.env` file via `${VAR}` substitution
- Exposes port 5173 for browser access
- Depends on the backend being available

---

## 5. Volumes and Networks

### 5.1 Named Volume

```yaml
volumes:
  mysql_data:
```

The `mysql_data` volume persists database data across container restarts. It is managed by Docker and stored in `/var/lib/docker/volumes/`.

### 5.2 Bridge Network

```yaml
networks:
  three-tier-network:
    driver: bridge
```

The `three-tier-network` provides internal communication between containers with automatic DNS resolution.

---

## 6. Deployment Commands

### 6.1 Start All Services

```bash
docker compose up -d
```

This starts all three services in detached mode.

### 6.2 Start and View Logs

```bash
docker compose up -d
docker compose logs -f
```

### 6.3 Stop Services

```bash
docker compose down
```

This stops all containers but preserves the `mysql_data` volume.

### 6.4 Stop and Remove Volumes

```bash
docker compose down -v
```

**Warning**: This removes the `mysql_data` volume and all database data.

### 6.5 Rebuild Images

If you need to rebuild images locally (e.g., after pulling new code):

```bash
docker compose build --no-cache
docker compose up -d
```

### 6.6 Check Service Status

```bash
docker compose ps
```

### 6.7 Check Container Logs

```bash
docker compose logs mysql
docker compose logs backend
docker compose logs frontend
```

### 6.8 Check Health Status

```bash
docker inspect three-tier-mysql --format '{{.State.Health.Status}}'
```

---

## 7. Health Check Verification

After starting the services, verify all health checks pass:

```bash
docker compose ps
```

Expected output:
- MySQL: `healthy`
- Backend: `running`
- Frontend: `running`

If MySQL shows `starting`, wait a few moments and check again. The `start_period: 30s` gives MySQL time to initialize.

---

## 8. Accessing the Application

Once all services are running:

- **Frontend**: `http://localhost:5173`
- **Backend API**: `http://localhost:3000/api/tasks`
- **Health Check**: `http://localhost:3000/health`
- **Database Health**: `http://localhost:3000/health/db`

---

## 9. Troubleshooting

### 9.1 MySQL Not Starting

```bash
docker compose logs mysql
```

Common issues:
- Incorrect `DB_PASSWORD` in `.env`
- Insufficient permissions on `mysql_data` volume
- Database initialization script error

### 9.2 Backend Cannot Connect to MySQL

```bash
docker compose logs backend
```

Ensure `DB_HOST=mysql` in the `.env` file. The backend uses the Docker service name, not `localhost`.

### 9.3 Port Already in Use

```bash
docker compose ps
```

If port 3000 or 5173 is already in use, either stop the conflicting process or modify the port mapping in `docker-compose.yml`.

### 9.4 Image Not Found Locally

```bash
docker login
docker compose build
docker compose up -d
```

If images haven't been built locally, `docker compose build` builds them from the Dockerfiles. After building, push to Docker Hub so other machines can pull them.

Ensure Docker Hub credentials are correct and the repositories exist in the `tessyokoloani` account.

---

## 10. Updating Images

To pull the latest images from Docker Hub:

```bash
docker compose pull
docker compose up -d
```

This updates the backend and frontend containers to the latest versions pushed to Docker Hub.

---

## 11. Production Considerations

For production deployment on EC2 or cloud infrastructure:

- Use a reverse proxy (Nginx, Traefik) in front of the frontend and backend
- Use HTTPS with SSL certificates (AWS Certificate Manager)
- Set up environment variables through a secrets manager
- Configure resource limits for containers
- Set up monitoring and logging (Datadog, CloudWatch)
- Use AWS RDS instead of the MySQL container for managed database service
- Implement auto-scaling for the backend
- Use an Application Load Balancer for traffic distribution

---

## 12. Security Reminders

- Never commit `.env` to Git
- Never publish MySQL port 3306 to the host
- Never use default or weak passwords
- Never expose the `.env` file in Docker images
- Always verify the `healthy` status before using the application
- Always update images regularly to include security patches

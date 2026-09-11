# Deployment Security — Three-Tier Task Manager

**Project:** Three-Tier Task Manager
**Stage:** Stage 2 — Containerization & Cloud Deployment
**Component:** Security for Containerized Deployment

---

## 1. Purpose

This document describes the security considerations for deploying the Three-Tier Task Manager to containerized environments and cloud infrastructure. It builds upon the security principles established in Stage 1 (ADR-001, security-overview) and extends them to the containerized deployment context.

---

## 2. Security Threat Model for Containerized Deployment

### 2.1 New Attack Surfaces

Containerized deployment introduces new security considerations that didn't exist in the local development environment:

- **Docker Hub image registry**: Images pushed to Docker Hub are accessible via the registry. Unauthorized access to images could expose application code and configuration patterns.
- **Container escape**: A compromised container could potentially escape its sandbox and access the host system.
- **Secrets in CI/CD**: The GitHub Actions pipeline uses secrets that must be protected from unauthorized access.
- **Network exposure**: Published ports create paths from the internet to the application.

### 2.2 Defense Strategy

The following security controls address each new attack surface:

| Threat | Control | Implementation |
|--------|---------|----------------|
| Unauthorized image access | Private Docker Hub repository | Images pushed to `tessyokoloani` private repo |
| Container escape | Non-root user in containers | Backend runs as `USER node` |
| Secrets exposure | GitHub Secrets | `DOCKERHUB_USERNAME`, `DOCKERHUB_TOKEN` stored as secrets |
| Network exposure | Minimal port publishing | Only frontend (5173) and backend (3000) published |
| Data exfiltration | No database port publishing | MySQL not exposed to host network |

---

## 3. Environment Variable Security

### 3.1 `.env` File Management

The application uses environment variables for configuration. The `.env` file contains sensitive values including `DB_PASSWORD` and `JWT_SECRET`.

**Security rules:**

- `.env` is excluded from Git via `.gitignore`
- `.env.example` is committed to Git as a template with placeholder values
- `.env` is excluded from Docker images via `.dockerignore`
- Production secrets are managed via GitHub Secrets for the CI/CD pipeline
- Local development uses the `.env` file with development-only values

### 3.2 `.env.example` Template

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=three_tier_task_manager
DB_USER=task_app
DB_PASSWORD=
JWT_SECRET=
JWT_EXPIRES_IN=1h
FRONTEND_URL=http://localhost:5173
```

The `.env.example` contains no actual secrets. Developers replace the placeholder values with their local development credentials.

### 3.3 Production Environment Variables

For production deployment on EC2 or other cloud infrastructure, environment variables should be managed through:

- AWS Secrets Manager or Parameter Store
- Docker secrets
- Environment files mounted at runtime (not baked into the image)

---

## 4. Docker Hub Security

### 4.1 Image Registry Security

Docker images are pushed to `tessyokoloani/three-tier-backend:latest` and `tessyokoloani/three-tier-frontend:latest`. Security measures include:

- **Private repository**: Images are stored in a private Docker Hub repository
- **Access control**: Only authorized team members can access the repository
- **Image scanning**: Docker Hub provides automated vulnerability scanning for images
- **Version tagging**: Images are tagged with `:latest` and should be tagged with version numbers for production deployments

### 4.2 CI/CD Pipeline Security

The GitHub Actions pipeline uses Docker Hub credentials stored as GitHub Secrets:

- `DOCKERHUB_USERNAME`: Docker Hub username
- `DOCKERHUB_TOKEN`: Docker Hub access token (not password)

These secrets are never exposed in the pipeline logs or source code. They are only accessible to the workflow at runtime.

### 4.3 Image Hardening

The Dockerfiles implement basic image hardening:

- **Alpine base**: `node:22-alpine` provides a minimal base image with reduced attack surface
- **Non-root user**: Backend runs as `USER node`
- **Layer caching**: `COPY package*.json ./` before `COPY . .` reduces rebuild scope
- **No secrets in image**: `.env` excluded via `.dockerignore`

---

## 5. Network Security for Deployment

### 5.1 Container Network Isolation

The `three-tier-network` bridge network isolates containers from each other and from the external network unless explicitly published:

- Frontend container: Port 5173 published for browser access
- Backend container: Port 3000 published for API access
- MySQL container: Port 3306 **not published** — internal only

### 5.2 Future Cloud Network Security

When deploying to AWS or other cloud providers:

- Use VPC with public and private subnets
- Place MySQL in a private subnet (no internet access)
- Place backend in a public subnet with an ALB
- Use security groups to control traffic flow
- Implement TLS/SSL termination at the ALB
- Use AWS Certificate Manager for SSL certificates

---

## 6. Least Privilege Principle

The deployment follows the principle of least privilege at every layer:

- **Database user**: `task_app` has only the permissions needed for the application
- **Container user**: Backend runs as non-root `node` user
- **CI/CD pipeline**: GitHub Actions has only the permissions needed to build and push images
- **Docker Hub access**: Only the CI/CD workflow has push access; other users have read-only access
- **Network access**: Only necessary ports are published; database is isolated

---

## 7. Defense in Depth for Deployment

Security controls are applied at multiple layers:

1. **Image layer**: Minimal base image, non-root user, no secrets in image
2. **Container layer**: Health checks, resource limits, restart policies
3. **Network layer**: Private Docker network, minimal port publishing
4. **Application layer**: JWT authentication, input validation, parameterized queries
5. **Data layer**: MySQL constraints, foreign keys, encrypted credentials
6. **Deployment layer**: GitHub Secrets, private Docker Hub, CI/CD access controls

---

## 8. Security Checklist for Production Deployment

- [ ] Docker Hub repository is private
- [ ] GitHub Secrets are configured for CI/CD
- [ ] `.env` file is excluded from Git
- [ ] `.env.example` is committed with placeholder values only
- [ ] MySQL port 3306 is not published to any host
- [ ] Backend runs as non-root user in containers
- [ ] Images are scanned for vulnerabilities
- [ ] Database credentials use strong, unique passwords
- [ ] JWT_SECRET is a long, random string
- [ ] CORS is configured to the production frontend URL
- [ ] Health checks are configured for all services
- [ ] `depends_on` uses `condition: service_healthy`

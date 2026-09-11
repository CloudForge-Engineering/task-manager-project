# Container Capabilities — Three-Tier Task Manager

**Project:** Three-Tier Task Manager
**Stage:** Stage 2 — Containerization & Cloud Deployment
**Component:** Docker Security Features

---

## 1. Purpose

This document describes the Docker-specific security features and capabilities used in the Three-Tier Task Manager. It documents how Docker's built-in security mechanisms are leveraged to protect the application.

---

## 2. Non-Root User Execution

The backend container runs as a non-root user:

```dockerfile
FROM node:22-alpine
WORKDIR /app
USER node
```

### Why This Matters

Running containers as root is a significant security risk. If an attacker exploits a vulnerability in the application, they gain full control of the container's filesystem as the root user. By running as `node`, the container limits the potential damage from an exploit.

The `node` user has restricted permissions — it can read and write application files but cannot modify system-level files or access other users' files.

### Security Impact

- Limits the attack surface if the application has a vulnerability
- Prevents privilege escalation from container to host
- Follows the principle of least privilege

---

## 3. Docker Network Security

### 3.1 User-Defined Bridge Network

The application uses a user-defined bridge network named `three-tier-network`:

```yaml
networks:
  three-tier-network:
    driver: bridge
```

### Security Capabilities

- **Automatic DNS resolution**: Containers can resolve each other by service name
- **Network isolation**: Containers on different networks cannot communicate unless explicitly connected
- **Internal-only communication**: MySQL is accessible only to containers on the same network
- **No host-level exposure**: Database port 3306 is not published to the host machine

### 3.2 Security Benefits

The network architecture ensures:

1. The database is not accessible from the internet
2. The backend is the only component that can access the database
3. The frontend cannot access the database directly
4. Traffic between containers stays within the Docker network

---

## 4. Image Security

### 4.1 Minimal Base Image

Both backend and frontend use `node:22-alpine` as the base image:

```dockerfile
FROM node:22-alpine
```

The Alpine Linux distribution is a minimal image (~5MB) compared to standard Node.js images (~1GB). This reduces the attack surface by including fewer packages and utilities.

### 4.2 Layer Optimization

The Dockerfiles optimize layer caching to minimize the image size and attack surface:

```dockerfile
COPY package*.json ./
RUN npm install
COPY --chown=node:node . .
```

By copying `package.json` and installing dependencies before copying the application code, changes to application code don't invalidate the dependency layer. This also ensures the `node_modules` directory is not included in the source code.

### 4.3 Docker Ignore

The `.dockerignore` files prevent unnecessary and potentially sensitive files from being included in the Docker image:

**Backend `.dockerignore`:**
```
node_modules
npm-debug.log
.env
.git
.gitignore
```

**Frontend `.dockerignore`:**
```
node_modules
dist
npm-debug.log
.git
.gitignore
```

The `.env` file is excluded from the image, ensuring credentials are never baked into Docker images.

---

## 5. Volume Security

### 5.1 Named Volumes

The `mysql_data` named volume persists database data:

```yaml
volumes:
  mysql_data:/var/lib/mysql
```

### Security Considerations

- Named volumes are managed by Docker and stored in a controlled location on the host
- The volume persists data across container restarts and recreation
- The volume is not directly accessible from the host unless explicitly mounted
- The `schema.sql` init script is mounted as read-only (`ro,z`)

### 5.2 Read-Only Mounts

The database initialization script is mounted as read-only:

```yaml
- ./database/schema.sql:/docker-entrypoint-initdb.d/01-schema.sql:ro,z
```

The `ro` flag ensures the script cannot be modified at runtime, preventing tampering with the database schema.

---

## 6. Health Checks

### 6.1 MySQL Health Check

The MySQL container has a health check that verifies the database is operational:

```yaml
healthcheck:
  test: ["CMD", "mysqladmin", "ping", "-h", "localhost", "-u", "task_app", "-p$${MYSQL_PASSWORD}"]
  interval: 10s
  timeout: 5s
  retries: 5
  start_period: 30s
```

### Security Implications

- Uses the application database account (`task_app`) rather than root
- Validates the same credentials the application uses
- Prevents the backend from starting before the database is ready
- Follows the principle of least privilege for health verification

---

## 7. Resource Isolation

Docker containers provide resource isolation that limits the impact of a compromised container:

- **Process isolation**: Each container runs in its own process namespace
- **Filesystem isolation**: Each container has its own filesystem
- **Network isolation**: Each container connects to defined networks
- **User namespace isolation**: Containers run with separate user IDs

While Docker provides basic isolation, additional hardening can be applied:

- Read-only root filesystem (`read_only: true`)
- No new privileges (`security_opt: ["no-new-privileges:true"]`)
- Resource limits (CPU, memory)

---

## 8. Secret Management

### 8.1 Current Implementation

For local development, secrets are managed via the `.env` file:

```env
DB_PASSWORD=task_app_password
JWT_SECRET=development-only-secret-change-me
```

### 8.2 CI/CD Secret Management

For the GitHub Actions pipeline, secrets are managed through GitHub Secrets:

- `DOCKERHUB_USERNAME`: Stored as GitHub secret
- `DOCKERHUB_TOKEN`: Stored as GitHub secret
- `DOCKERHUB_PASSWORD`: Used instead of `DOCKERHUB_TOKEN` in some contexts

These secrets are injected at runtime and never appear in source code or pipeline logs.

### 8.3 Future Cloud Secret Management

For AWS deployment, secrets should be managed through:

- AWS Secrets Manager
- AWS Parameter Store
- Docker secrets (when using Docker Swarm)
- HashiCorp Vault (for advanced deployments)

---

## 9. Container Security Best Practices Summary

| Practice | Implementation | Status |
|----------|---------------|--------|
| Non-root user | `USER node` in backend Dockerfile | ✅ |
| Minimal base image | `node:22-alpine` | ✅ |
| `.env` excluded from image | `.dockerignore` | ✅ |
| `node_modules` excluded | `.dockerignore` | ✅ |
| Health checks configured | MySQL health check | ✅ |
| Private Docker Hub | `tessyokoloani` repository | ✅ |
| Secrets in GitHub Secrets | `DOCKERHUB_USERNAME`, `DOCKERHUB_TOKEN` | ✅ |
| Network isolation | `three-tier-network` | ✅ |
| Database not published | No `ports` for MySQL | ✅ |
| Read-only init scripts | `:ro,z` on schema.sql | ✅ |

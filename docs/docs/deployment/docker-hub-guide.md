# Docker Hub Guide — Three-Tier Task Manager

**Project:** Three-Tier Task Manager
**Stage:** Stage 2 — Containerization & Cloud Deployment
**Component:** Docker Hub Image Management

---

## 1. Purpose

This guide explains how to build, tag, and push Docker images to Docker Hub for the Three-Tier Task Manager. It covers the complete workflow from building images to pulling and deploying them on any machine.

---

## 2. Docker Hub Account Setup

### 2.1 Create a Docker Hub Account

1. Go to [hub.docker.com](https://hub.docker.com)
2. Sign up for a free account
3. Choose the username: `tessyokoloani`
4. Verify your email address
5. Complete your profile

### 2.2 Create a Repository

Create two Docker Hub repositories:

| Repository Name | Description | Visibility |
|----------------|-------------|------------|
| `three-tier-backend` | Node.js/Express API | Private |
| `three-tier-frontend` | React frontend application | Private |

### 2.3 Generate Access Token

1. Go to Docker Hub → Account Settings → Security
2. Click **New Access Token**
3. Choose a name (e.g., `github-actions-deploy`)
4. Select **Read & Write** permissions
5. Copy the token securely

This token will be used in GitHub Actions as `DOCKERHUB_TOKEN`.

---

## 3. Building Docker Images Locally

### 3.1 Build Backend Image

```bash
docker compose build --backend
# Or build all images at once:
docker compose build
```

### 3.2 Build Frontend Image

```bash
docker compose build --frontend
```

### 3.3 Verify Images

```bash
docker images
```

Expected output:
```text
REPOSITORY                          TAG       IMAGE ID       CREATED       SIZE
tessyokoloani/three-tier-backend    latest    <image-id>     <time>        <size>
tessyokoloani/three-tier-frontend   latest    <image-id>     <time>        <size>
```

---

## 4. Tagging Docker Images

### 4.1 Version Tags

While `:latest` is used for development, consider tagging with version numbers for production:

```bash
docker tag tessyokoloani/three-tier-backend:latest tessyokoloani/three-tier-backend:v1.0.0
docker tag tessyokoloani/three-tier-frontend:latest tessyokoloani/three-tier-frontend:v1.0.0
```

### 4.2 Semantic Versioning

Follow semantic versioning for tags:

- `v1.0.0` — First production release
- `v1.1.0` — Feature update
- `v1.0.1` — Bug fix
- `latest` — Always points to the most recent build

---

## 5. Pushing Images to Docker Hub

### 5.1 Login to Docker Hub

```bash
docker login
```

Enter your Docker Hub username (`tessyokoloani`) and password/access token.

### 5.2 Push Backend Image

```bash
docker push tessyokoloani/three-tier-backend:latest
```

### 5.3 Push Frontend Image

```bash
docker push tessyokoloani/three-tier-frontend:latest
```

### 5.4 Push Versioned Images

```bash
docker push tessyokoloani/three-tier-backend:v1.0.0
docker push tessyokoloani/three-tier-frontend:v1.0.0
```

### 5.5 Verify on Docker Hub

Log in to [hub.docker.com](https://hub.docker.com) and check that your repositories have the latest images.

---

## 6. Pulling Images on Deployment

### 6.1 Login to Docker Hub

On the deployment machine:

```bash
docker login
```

### 6.2 Pull Images

```bash
docker pull tessyokoloani/three-tier-backend:latest
docker pull tessyokoloani/three-tier-frontend:latest
```

### 6.3 Pull and Deploy with Docker Compose

```bash
docker compose pull
docker compose up -d
```

This pulls the latest images and starts all services.

---

## 7. GitHub Actions CI/CD

The project uses GitHub Actions to automate building and pushing images. The pipeline is defined in `.github/workflows/docker-build-push.yml`.

### 7.1 Required GitHub Secrets

Set up the following secrets in your GitHub repository settings:

| Secret Name | Value | Description |
|------------|-------|-------------|
| `DOCKERHUB_USERNAME` | `tessyokoloani` | Your Docker Hub username |
| `DOCKERHUB_TOKEN` | *(access token)* | Your Docker Hub access token |

### 7.2 Pipeline Trigger

The pipeline triggers on:
- Push to the `main` branch
- Pull requests to the `main` branch

### 7.3 Pipeline Steps

1. **Checkout**: Clones the repository
2. **Docker Hub Login**: Authenticates with Docker Hub using GitHub Secrets
3. **Build Backend**: Builds and pushes `tessyokoloani/three-tier-backend:latest`
4. **Build Frontend**: Builds and pushes `tessyokoloani/three-tier-frontend:latest`

### 7.4 Managing GitHub Secrets

1. Go to GitHub repository → Settings → Secrets and variables → Actions
2. Click **New repository secret**
3. Add `DOCKERHUB_USERNAME` with value `tessyokoloani`
4. Add `DOCKERHUB_TOKEN` with your access token value

---

## 8. Local Development Workflow

### 8.1 Build and Deploy Locally

```bash
# Build images
docker build -t tessyokoloani/three-tier-backend:latest ./backend
docker build -t tessyokoloani/three-tier-frontend:latest ./frontend

# Push to Docker Hub
docker push tessyokoloani/three-tier-backend:latest
docker push tessyokoloani/three-tier-frontend:latest

# On any machine, pull and deploy
docker compose pull
docker compose up -d
```

### 8.2 Development Without Docker Hub

For local development, build and run without pushing to Docker Hub:

```bash
# Build locally using docker-compose build (uses build: directives in docker-compose.yml)
docker compose build

# Run locally
docker compose up -d
```

The `docker-compose.yml` includes `build:` directives for backend and frontend, so `docker compose build` works without needing pre-built images on Docker Hub.

---

## 9. Image Optimization Tips

### 9.1 Reduce Image Size

- Use `node:22-alpine` as the base image (already implemented)
- Multi-stage builds for the frontend (build with Vite, serve with Nginx)
- Exclude unnecessary files with `.dockerignore`

### 9.2 Cache Optimization

- Copy `package*.json` before application code (already implemented)
- Use layer caching to speed up rebuilds

### 9.3 Security Scanning

Enable Docker Hub's automated vulnerability scanning:

1. Go to Docker Hub → Repository Settings → Automated Builds
2. Enable vulnerability scanning
3. Review scan results for security vulnerabilities

---

## 10. Troubleshooting

### 10.1 Image Push Fails

```bash
docker login
docker push tessyokoloani/three-tier-backend:latest
```

Ensure you're logged in with correct credentials and have write access to the repository.

### 10.2 Image Pull Fails

```bash
docker login
docker pull tessyokoloani/three-tier-backend:latest
```

Ensure the repository is public or you have access to the private repository.

### 10.3 Access Denied

```bash
docker info
```

Check that Docker Hub credentials are correct and the token has read/write permissions.

---

## 11. Best Practices Summary

- Always tag images with version numbers for production
- Keep `:latest` tag for development only
- Never commit `.env` or secrets to Git
- Enable Docker Hub vulnerability scanning
- Use GitHub Secrets for CI/CD credentials
- Regularly update base images (`node:22-alpine`) for security patches
- Push images on every commit to `main` via GitHub Actions
- Test locally before pushing to Docker Hub

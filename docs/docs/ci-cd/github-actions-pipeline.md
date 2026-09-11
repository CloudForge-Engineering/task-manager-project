# GitHub Actions Pipeline — Three-Tier Task Manager

**Project:** Three-Tier Task Manager
**Stage:** Stage 2 — Containerization & Cloud Deployment
**Component:** Continuous Integration / Continuous Deployment

---

## 1. Purpose

This document explains the GitHub Actions CI/CD pipeline for the Three-Tier Task Manager. The pipeline automates building Docker images and pushing them to Docker Hub whenever code is pushed to the `main` branch.

---

## 2. Pipeline Overview

The pipeline is defined in `.github/workflows/docker-build-push.yml` inside the `three-tier-task-manager` directory. When GitHub Actions checks out the repository, the workspace is the repository root, so build contexts use `./backend` and `./frontend`.

```yaml
name: Build and Push to Docker Hub
on:
  push:
    branches:
      - main
  pull_request:
    branches:
      - main
jobs:
  build-and-push:
    runs-on: ubuntu-latest
    steps:
      - Checkout code
      - Log in to Docker Hub
      - Build and Push Backend
      - Build and Push Frontend
```

---

## 3. Pipeline Triggers

### 3.1 Push to Main

The pipeline triggers automatically whenever code is pushed to the `main` branch. This ensures that every commit results in a new Docker image being built and pushed to Docker Hub.

### 3.2 Pull Requests

The pipeline also triggers on pull requests to `main`, allowing developers to verify that changes build successfully before merging.

---

## 4. Pipeline Steps

### 4.1 Step 1: Checkout Code

```yaml
- name: Checkout code
  uses: actions/checkout@v4
```

This step clones the GitHub repository to the GitHub Actions runner. All source code, Dockerfiles, and configuration files are available for the build process.

### 4.2 Step 2: Log in to Docker Hub

```yaml
- name: Log in to Docker Hub
  uses: docker/login-action@v3
  with:
    username: ${{ secrets.DOCKERHUB_USERNAME }}
    password: ${{ secrets.DOCKERHUB_TOKEN }}
```

This step authenticates with Docker Hub using credentials stored as GitHub Secrets:

- `DOCKERHUB_USERNAME`: Docker Hub username (`tessyokoloani`)
- `DOCKERHUB_TOKEN`: Docker Hub access token (not password)

These secrets are encrypted and never exposed in pipeline logs. They are only accessible at runtime.

### 4.3 Step 3: Build and Push Backend

```yaml
- name: Build and Push Backend
  uses: docker/build-push-action@v5
  with:
    context: ./backend
    push: true
    tags: tessyokoloani/three-tier-backend:latest
```

This step:
1. Builds the backend Docker image using the build context at `./backend`
2. Pushes the image to Docker Hub as `tessyokoloani/three-tier-backend:latest`

The build context includes:
- `src/` — All backend source files
- `package.json` and `package-lock.json` — Dependencies
- `Dockerfile` — Build instructions
- `.dockerignore` — Excluded files

### 4.4 Step 4: Build and Push Frontend

```yaml
- name: Build and Push Frontend
  uses: docker/build-push-action@v5
  with:
    context: ./frontend
    push: true
    tags: tessyokoloani/three-tier-frontend:latest
```

This step:
1. Builds the frontend Docker image using the build context at `./frontend`
2. Pushes the image to Docker Hub as `tessyokoloani/three-tier-frontend:latest`

---

## 5. GitHub Secrets Configuration

### 5.1 Setting Up Secrets

1. Go to your GitHub repository → Settings → Secrets and variables → Actions
2. Click **New repository secret**
3. Add the following secrets:

**Secret 1: `DOCKERHUB_USERNAME`**
- Name: `DOCKERHUB_USERNAME`
- Value: `tessyokoloani`

**Secret 2: `DOCKERHUB_TOKEN`**
- Name: `DOCKERHUB_TOKEN`
- Value: Your Docker Hub access token (generated from Docker Hub Account Settings → Security)

### 5.2 Security Notes

- Secrets are encrypted and stored securely by GitHub
- Secrets are never printed in pipeline logs
- Secrets are only accessible to workflows in the repository
- Access can be restricted to specific branches or environments
- Tokens should have read/write permissions for Docker Hub
- Rotate tokens periodically and update the GitHub Secret

---

## 6. Pipeline Architecture

```text
GitHub Repository (main branch)
        │
        ▼
┌─────────────────────────────────────────┐
│         GitHub Actions Runner           │
│                                         │
│  1. Checkout Code                       │
│     actions/checkout@v4                 │
│                                         │
│  2. Docker Hub Login                    │
│     docker/login-action@v3              │
│     (using GitHub Secrets)              │
│                                         │
│  3. Build Backend Image                 │
│     docker/build-push-action@v5         │
│     → tessyokoloani/three-tier-backend  │
│                                         │
│  4. Build Frontend Image                │
│     docker/build-push-action@v5         │
│     → tessyokoloani/three-tier-frontend │
│                                         │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│         Docker Hub                      │
│                                         │
│  tessyokoloani/three-tier-backend:latest│
│  tessyokoloani/three-tier-frontend:latest│
│                                         │
└─────────────────────────────────────────┘
```

---

## 7. Monitoring the Pipeline

### 7.1 View Pipeline Runs

1. Go to your GitHub repository → Actions tab
2. Click on a workflow run to see detailed logs
3. Each step shows its output and execution time

### 7.2 Debugging Failed Builds

Common issues and solutions:

| Issue | Solution |
|-------|----------|
| Docker Hub login fails | Verify `DOCKERHUB_USERNAME` and `DOCKERHUB_TOKEN` secrets |
| Build context not found | Verify paths in workflow file match repository structure |
| Build fails | Check pipeline logs for specific error messages |
| Push denied | Verify Docker Hub repository permissions |

### 7.3 Checking Image Availability

After a successful pipeline run:

```bash
docker pull tessyokoloani/three-tier-backend:latest
docker pull tessyokoloani/three-tier-frontend:latest
```

---

## 8. Extending the Pipeline

The pipeline can be extended with additional steps:

### 8.1 Add Tests

Add a testing step before building images:

```yaml
- name: Run Tests
  run: |
    cd backend
    npm install
    npm test
```

### 8.2 Add Multiple Tags

Tag images with version numbers:

```yaml
tags: |
  tessyokoloani/three-tier-backend:latest
  tessyokoloani/three-tier-backend:v1.0.0
```

### 8.3 Deploy to Cloud

Add a deployment step after pushing images:

```yaml
- name: Deploy to EC2
  run: |
    ssh -i ${{ secrets.AWS_KEY }} ec2-user@${{ secrets.EC2_IP }} \
      "docker compose pull && docker compose up -d"
```

### 8.4 Environment-Specific Deployments

Use GitHub environments for staging and production:

```yaml
jobs:
  deploy-staging:
    environment: staging
    ...
  deploy-production:
    environment: production
    if: github.ref == 'refs/heads/main'
    ...
```

---

## 9. Best Practices

- Keep the workflow file simple and readable
- Use semantic versioning for production image tags
- Always use `:latest` for development images
- Regularly update action versions (`@v4`, `@v5`)
- Monitor pipeline runs for failures
- Store secrets as GitHub Secrets, never in source code
- Use `context:` paths that match the repository structure
- Keep `.dockerignore` files up to date
- Test the pipeline with a dry run before relying on it

---

## 10. Summary

The GitHub Actions pipeline automates the complete workflow from code commit to Docker Hub deployment:

1. Code pushed to `main` branch
2. Pipeline triggers automatically
3. Backend and frontend images are built
4. Images are pushed to `tessyokoloani` Docker Hub repositories
5. Any machine with `docker-compose.yml` can pull and deploy the latest images

This ensures consistent, repeatable deployments with no manual intervention required for image building and pushing.

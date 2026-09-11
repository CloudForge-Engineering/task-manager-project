# Three-Tier Task Manager

A production-oriented three-tier application built as a Cloud Architecture and Cloud Security learning project.

## Architecture

The application consists of three logical tiers:

- **Frontend**: React + Vite
- **Backend**: Node.js + Express
- **Database**: MySQL 8.4

Architecture:

```
User
  ↓
React Frontend (Presentation Tier)
  ↓  HTTP Requests
Node.js / Express API (Application Tier)
  ↓  Database Queries
MySQL (Data Tier)
```

The frontend **never communicates directly with the database**. All data access passes through the backend.

## Project Objectives

This project is designed to demonstrate:

- Three-tier architecture
- Application security
- Network security principles
- Least privilege
- API design
- Database security
- Containerization
- CI/CD pipelines
- Docker Hub deployment
- AWS cloud deployment
- Monitoring and observability
- Incident notification
- Cost awareness
- Architecture documentation

## Project Stages

### Stage 1 — Local Three-Tier Application

Build and validate the application locally.

Technologies:

- React
- Node.js
- Express
- MySQL

### Stage 2 — Containerization & Cloud Deployment

Containerize the application tiers and deploy via Docker Hub.

Technologies:

- Docker
- Docker Compose
- GitHub Actions (CI/CD)
- Docker Hub (Image Registry)

#### Docker Images

| Service | Image Tag | Repository |
|---------|-----------|------------|
| Backend | `latest` | `tessyokoloani/three-tier-backend` |
| Frontend | `latest` | `tessyokoloani/three-tier-frontend` |

#### Build and Push

```bash
# Build images locally
docker compose build

# Push to Docker Hub
docker push tessyokoloani/three-tier-backend:latest
docker push tessyokoloani/three-tier-frontend:latest
```

#### Deploy with Docker Compose

```bash
# Build images locally (uses build: directives in docker-compose.yml)
docker compose build

# Deploy all services
docker compose up -d

# View logs
docker compose logs -f

# Stop services
docker compose down
```

#### CI/CD Pipeline

The project uses GitHub Actions to automate building and pushing Docker images. The pipeline triggers on push to the `main` branch.

- **Backend**: Built and pushed to `tessyokoloani/three-tier-backend:latest`
- **Frontend**: Built and pushed to `tessyokoloani/three-tier-frontend:latest`
- **Secrets**: `DOCKERHUB_USERNAME` and `DOCKERHUB_TOKEN` stored as GitHub Secrets

See `docs/ci-cd/github-actions-pipeline.md` for the complete CI/CD documentation.

#### Docker Hub Setup

1. Create a Docker Hub account (`tessyokoloani`)
2. Create private repositories: `three-tier-backend`, `three-tier-frontend`
3. Generate a Docker Hub access token
4. Add secrets to GitHub: `DOCKERHUB_USERNAME`, `DOCKERHUB_TOKEN`
5. Push images to Docker Hub

### Stage 3 — AWS Deployment

Deploy the application using AWS infrastructure.

Planned services include:

- Amazon VPC
- Application Load Balancer
- EC2
- Amazon RDS
- Route 53
- AWS Certificate Manager
- IAM
- Security Groups

Terraform is intentionally excluded at this stage.

### Stage 4 — Monitoring and Notification

Monitor the application and infrastructure.

Frontend monitoring:

- Uptime Kuma

Backend monitoring:

- Datadog

Notifications:

- Slack

## Architecture Principles

- Separation of concerns
- Least privilege
- Defense in depth
- Secure by design
- Observability
- Cost awareness
- Failure awareness

## Security Principle

The frontend must never communicate directly with the database.

All database access must pass through the backend application.

### Deployment Security

Additional security measures for containerized deployment:

- Backend runs as non-root user (`USER node`)
- `.env` file excluded from Docker images and Git
- MySQL port 3306 not published to host
- Docker Hub images stored in a private repository
- CI/CD credentials stored as GitHub Secrets
- Health checks ensure service readiness
- Docker network isolates containers
- Secrets managed via GitHub Secrets and environment variables

See `docs/security/deployment-security.md` and `docs/security/container-capabilities.md` for complete security documentation.

## Container Architecture

### Services

```yaml
Services:
  mysql:       # Database container (internal only)
  backend:     # Node.js/Express API (port 3000)
  frontend:    # React application (port 5173)

Networks:
  three-tier-network  # User-defined bridge (172.20.0.0/16)

Volumes:
  mysql_data   # Persistent database storage
```

### Docker Compose Commands

```bash
# Start all services
docker compose up -d

# Stop all services
docker compose down

# Stop and remove volumes (deletes database)
docker compose down -v

# Rebuild images
docker compose build --no-cache

# Check service status
docker compose ps

# Check logs
docker compose logs -f

# Check MySQL health
docker inspect three-tier-mysql --format '{{.State.Health.Status}}'
```

## Documentation Structure

All documentation is created alongside implementation, not after.

| Document | Path | Purpose |
|----------|------|---------|
| Architecture Overview | `docs/architecture/container-architecture.md` | Containerized architecture design |
| Docker Networking | `docs/architecture/docker-networking.md` | Docker network topology and DNS |
| Deployment Security | `docs/security/deployment-security.md` | Security for cloud deployment |
| Container Capabilities | `docs/security/container-capabilities.md` | Docker security features |
| Docker Compose Guide | `docs/deployment/docker-compose-guide.md` | Deployment instructions |
| Docker Hub Guide | `docs/deployment/docker-hub-guide.md` | Image management and Docker Hub |
| GitHub Actions Pipeline | `docs/ci-cd/github-actions-pipeline.md` | CI/CD pipeline documentation |
| ADR-001 | `docs/adr/ADR-001-three-tier-architecture.md` | Three-tier architecture decision |
| ADR-002 | `docs/adr/ADR-002-containerization.md` | Containerization decision |
| Test Plan | `docs/testing/test-plan.md` | Input validation and authorization tests |
| Health Checks | `docs/operations/health-checks-and-service-readiness.md` | Docker health check implementation |

## Prerequisites

### For Development

- Node.js 22+
- MySQL 8.4
- npm

### For Containerized Deployment

- Docker 24.0+
- Docker Compose 2.0+
- Git
- Docker Hub account (`tessyokoloani`)
- GitHub repository access
- GitHub Secrets (`DOCKERHUB_USERNAME`, `DOCKERHUB_TOKEN`)

## Key Features

- Three-tier architecture with React, Node.js/Express, and MySQL
- JWT authentication with bcrypt password hashing
- Server-side input validation and parameterized queries
- Object-level authorization for all task operations
- PATCH requests for partial task updates
- Docker containerization with health checks and dependency readiness
- Persistent database storage via named volumes
- CI/CD pipeline with GitHub Actions
- Docker Hub image management
- Comprehensive documentation and architecture decision records

## Interview Questions

The project includes 26 interview questions and answers covering architecture, backend, security, frontend, Docker, database, and deployment topics.

See `social_media/05_interview_questions.md` for the complete set.

## Social Media Content

The project includes social media content for sharing the learning journey:

- **Notion Documentation** (`social_media/01_notion_documentation.md`) — Full project overview
- **Blog Post** (`social_media/02_blogpost.md`) — Stage 1 learning journey
- **LinkedIn Post** (`social_media/03_linkedin_post.md`) — Professional storytelling
- **Diagram Prompts** (`social_media/04_diagram_prompts.md`) — ChatGPT architectural diagram prompts

## Community

This project was created by **Tessy Okoloani** as a learning project in Cloud Architecture, Cloud Security, and DevOps.

---

*Documentation is created alongside implementation, not after.*

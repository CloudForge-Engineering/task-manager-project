# ADR-002: Adopt Containerization and Docker Hub Deployment

## Status

Accepted

## Date

2026-08-23

## Context

The Three-Tier Task Manager has been successfully built and validated as a local three-tier application (Stage 1). The application consists of a React frontend, a Node.js/Express backend, and a MySQL database.

The next logical step is to make the application portable, reproducible, and deployable across different environments. Local development has proven the application works, but it relies on manually installed dependencies and configurations that may differ across machines.

Containerization addresses this by packaging each tier into an isolated, self-contained unit with all its dependencies. Docker Hub provides a centralized registry for storing and distributing container images.

Key decisions that led to this ADR:

1. The application must be deployable on any machine with Docker installed
2. The database configuration, application code, and dependencies must be version-controlled and reproducible
3. Images must be shareable via Docker Hub for team collaboration and deployment
4. The CI/CD pipeline must automate image building and deployment
5. Security must be maintained at every layer — container, application, and deployment

## Decision

The application will be containerized using Docker and Docker Compose, with images pushed to Docker Hub (`tessyokoloani`).

Containerization approach:

1. **Backend**: `node:22-alpine` base image with Node.js dependencies installed via `npm install`
2. **Frontend**: `node:22-alpine` base image with React application served via Vite dev server
3. **Database**: Official `mysql:8.4` image with health checks and persistent volume
4. **Orchestration**: Docker Compose with a user-defined bridge network and health checks
5. **Registry**: Docker Hub (`tessyokoloani/three-tier-backend:latest`, `tessyokoloani/three-tier-frontend:latest`)
6. **CI/CD**: GitHub Actions pipeline for automated building and pushing

Docker Hub images:

| Service | Image Tag | Repository |
|---------|-----------|------------|
| Backend | `latest` | `tessyokoloani/three-tier-backend` |
| Frontend | `latest` | `tessyokoloani/three-tier-frontend` |

## Security Considerations

### Image Security

- Backend runs as non-root user (`USER node`)
- `.env` file excluded from Docker images via `.dockerignore`
- `node_modules` excluded from Docker images
- Minimal base image (`node:22-alpine`) reduces attack surface
- Secrets never baked into Docker images

### Registry Security

- Docker Hub repository is private
- Access tokens stored as GitHub Secrets (not passwords)
- Automated vulnerability scanning enabled

### Network Security

- MySQL port 3306 not published to host
- User-defined bridge network isolates containers
- Docker DNS provides service-name resolution
- Only necessary ports published (frontend 5173, backend 3000)

### CI/CD Security

- GitHub Actions secrets protect Docker Hub credentials
- Pipeline only triggers on commits to `main` branch
- Build context limited to necessary files
- `DOCKERHUB_USERNAME` and `DOCKERHUB_TOKEN` stored as encrypted secrets

## Consequences

### Positive

- Application is portable across any machine with Docker installed
- Images are version-controlled and reproducible
- CI/CD pipeline automates image building and deployment
- Team members can pull and run the application without manual setup
- Security is maintained at every layer (container, registry, network, CI/CD)
- Database data persists across container restarts via named volumes
- Health checks ensure service readiness before dependent services start
- Docker Hub provides a centralized, shareable image registry
- Foundation for future cloud deployment (Stage 3 — AWS)

### Negative

- Docker Hub requires account maintenance and access token management
- Image builds add overhead to the development workflow
- Private repository requires authentication to pull images
- CI/CD pipeline adds complexity and potential failure points
- Container networking requires understanding of Docker DNS and bridge networks
- Image sizes may be larger than native installations due to base image overhead
- Debugging containerized applications requires familiarity with Docker logging and inspection tools

### Neutral

- Additional documentation required for deployment and security
- Environment variable management becomes more important (`.env`, secrets)
- Team members need basic Docker knowledge
- Development workflow changes from direct execution to container-based execution

## Alternatives Considered

### Alternative 1: Local Development Only

Continue with Stage 1 local development without containerization.

**Rejected because**: Application is not portable, dependencies vary across machines, and deployment requires manual setup on every new environment.

### Alternative 2: Containerization Without Docker Hub

Use Docker Compose locally but do not push images to any registry.

**Rejected because**: Images cannot be shared with team members, deployed on remote machines, or used in CI/CD pipelines. Docker Hub is essential for distribution and deployment.

### Alternative 3: Use Managed Container Services

Use AWS ECS, Google Cloud Run, or Azure Container Apps instead of Docker Hub.

**Rejected because**: These services belong to Stage 3 (AWS deployment). Docker Hub is the appropriate choice for Stage 2, which focuses on containerization fundamentals and image management.

### Alternative 4: Use Docker Hub Public Repository

Push images to a public Docker Hub repository.

**Rejected because**: Public repositories expose application code and configuration patterns to the public. A private repository is necessary to protect intellectual property and security configurations.

## Rationale

Containerization with Docker Hub provides the ideal balance of simplicity and capability for Stage 2. It builds directly on the three-tier architecture established in Stage 1 without introducing unnecessary complexity. The approach teaches fundamental containerization, Docker networking, and CI/CD concepts that are directly applicable to the AWS deployment in Stage 3.

The use of GitHub Actions for CI/CD is a natural extension of using GitHub as the version control platform. It introduces automated pipeline concepts without requiring additional infrastructure setup.

This decision is consistent with the project's security principles (ADR-001) by maintaining the same three-tier security boundaries and adding container-level security controls.

## Related ADRs

- **ADR-001**: Adopt Three-Tier Application Architecture — The foundation that containerization builds upon
- **Future ADR**: Adopt AWS Cloud Deployment — Stage 3 will reference this ADR for container-to-cloud transition

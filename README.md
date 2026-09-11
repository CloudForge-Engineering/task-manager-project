# Three-Tier Task Manager Application

A containerized three-tier Task Manager application built with **Node.js, Express, MySQL, Docker, and GitHub Actions**.

The project demonstrates how a backend API, frontend application, and relational database can be packaged and deployed as separate services, connected through a Docker network, and integrated into a CI/CD pipeline.

---

## Architecture

```text
                    ┌─────────────────────┐
                    │       Browser       │
                    └──────────┬──────────┘
                               │
                               │ HTTP :80
                               ▼
                 ┌─────────────────────────┐
                 │   Frontend Container    │
                 │                         │
                 │   Port 5173             │
                 └────────────┬────────────┘
                              │
                              │ API Requests
                              ▼
                 ┌─────────────────────────┐
                 │   Backend Container     │
                 │                         │
                 │   Node.js / Express     │
                 │   Port 3000             │
                 └────────────┬────────────┘
                              │
                              │ MySQL :3306
                              ▼
                 ┌─────────────────────────┐
                 │    MySQL Container      │
                 │                         │
                 │   Database              │
                 │   three_tier_task_manager│
                 └─────────────────────────┘

                     Docker Network
                   three-tier-network
```

---

## Technology Stack

| Layer                | Technology            |
| -------------------- | --------------------- |
| Frontend             | JavaScript / React    |
| Backend              | Node.js / Express     |
| Database             | MySQL 8.4             |
| Containerization     | Docker                |
| Container Networking | Docker Bridge Network |
| Image Registry       | Docker Hub            |
| CI/CD                | GitHub Actions        |
| Runtime Environment  | Linux / AWS           |
| Database Storage     | Docker Named Volume   |

---

## Project Structure

```text
three-tier-task-manager/
│
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── package-lock.json
│   └── ...
│
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   └── ...
│
├── database/
│   └── schema.sql
│
├── .github/
│   └── workflows/
│       └── docker-publish.yml
│
├── docker-compose.yml
├── .env
└── README.md
```

---

# Application Components

## 1. Frontend

The frontend provides the user interface for the Task Manager application.

It communicates with the backend through HTTP API requests.

The container exposes:

```text
Container: 5173
Host:      80
```

Docker port mapping:

```bash
-p 80:5173
```

This means:

```text
Browser
   │
   │ Port 80
   ▼
Docker Host
   │
   │ Port 5173
   ▼
Frontend Container
```

---

## 2. Backend

The backend is a Node.js/Express API responsible for:

* User registration
* User authentication
* JWT authentication
* Task creation
* Task retrieval
* Task updates
* Task deletion
* Database communication

The backend listens on:

```text
Port 3000
```

Docker port mapping:

```bash
-p 3000:3000
```

The backend connects to MySQL using the Docker service hostname:

```text
DB_HOST=mysql
```

It does **not** use:

```text
localhost
```

because `localhost` inside the backend container refers to the backend container itself.

---

## 3. MySQL Database

The application uses:

```text
MySQL 8.4
```

Database:

```text
three_tier_task_manager
```

Application database user:

```text
task_app
```

The database contains tables including:

```text
users
tasks
```

The database uses a Docker named volume:

```text
mysql_data
```

This keeps database data separate from the MySQL container itself.

If the MySQL container is replaced, the database volume can remain intact.

---

# Docker Networking

The application uses a custom Docker bridge network:

```text
three-tier-network
```

Create the network manually with:

```bash
docker network create three-tier-network
```

Containers connected to the same Docker network can communicate using container/service names.

For example:

```text
Backend
   │
   │ DB_HOST=mysql
   ▼
MySQL
```

Docker's internal DNS resolves:

```text
mysql
```

to the MySQL container.

Test DNS resolution:

```bash
docker exec task-manager-backend getent hosts mysql
```

Test TCP connectivity:

```bash
docker exec task-manager-backend sh -c 'getent hosts mysql && nc -zv mysql 3306'
```

A successful result should show that `mysql` resolves and port `3306` is open.

---

# Running the Application with Docker Compose

Create a `.env` file containing the required environment variables.

Example:

```env
MYSQL_PASSWORD=your_database_password
MYSQL_ROOT_PASSWORD=your_root_password
MYSQL_DATABASE=three_tier_task_manager
MYSQL_USER=task_app

DB_HOST=mysql
DB_NAME=three_tier_task_manager
DB_PASSWORD=your_database_password
DB_PORT=3306
DB_USER=task_app

JWT_EXPIRES_IN=1h
JWT_SECRET=your_jwt_secret

PORT=3000
FRONTEND_URL=your_frontend_url
```

Do not commit `.env` to Git.

Start the application:

```bash
docker compose up -d
```

Check running containers:

```bash
docker ps
```

View logs:

```bash
docker compose logs
```

View backend logs:

```bash
docker logs three-tier-backend
```

Stop the application:

```bash
docker compose down
```

---

# Docker Images

The application uses two custom Docker images.

### Backend

```text
tessyokoloani/three-tier-backend
```

### Frontend

```text
tessyokoloani/three-tier-frontend
```

MySQL uses the official image:

```text
mysql:8.4
```

---

# Building Docker Images

Build the backend:

```bash
docker build -t tessyokoloani/three-tier-backend:latest ./backend
```

Build the frontend:

```bash
docker build -t tessyokoloani/three-tier-frontend:latest ./frontend
```

Verify the images:

```bash
docker images
```

---

# Running the Containers Manually

## MySQL

The MySQL container must be connected to:

```text
three-tier-network
```

The backend expects the MySQL hostname:

```text
mysql
```

---

## Backend

Example:

```bash
docker run -d \
  --name task-manager-backend \
  --restart unless-stopped \
  --network three-tier-network \
  -p 3000:3000 \
  -e DB_HOST=mysql \
  -e DB_PORT=3306 \
  -e DB_NAME=three_tier_task_manager \
  -e DB_USER=task_app \
  -e DB_PASSWORD='YOUR_DB_PASSWORD' \
  -e JWT_EXPIRES_IN=1h \
  -e JWT_SECRET='YOUR_JWT_SECRET' \
  -e PORT=3000 \
  tessyokoloani/three-tier-backend:latest
```

---

## Frontend

```bash
docker run -d \
  --name task-manager-frontend \
  --restart unless-stopped \
  -p 80:5173 \
  tessyokoloani/three-tier-frontend:latest
```

---

# Troubleshooting Experience

During deployment, the backend initially produced:

```text
getaddrinfo ENOTFOUND mysql
```

This indicated that the backend could not resolve the hostname:

```text
mysql
```

The first investigation was:

```bash
docker network ls
```

The backend and MySQL containers were not connected to the same custom Docker network.

A dedicated network was created:

```bash
docker network create three-tier-network
```

The backend was then connected:

```bash
docker network connect \
  --alias backend \
  three-tier-network \
  task-manager-backend
```

DNS resolution was tested:

```bash
docker exec task-manager-backend getent hosts mysql
```

Then TCP connectivity:

```bash
docker exec task-manager-backend sh -c \
'getent hosts mysql && nc -zv mysql 3306'
```

The result confirmed:

```text
mysql (172.18.0.x:3306) open
```

At this point networking was working.

The error then changed to:

```text
Access denied for user 'task-app'@'172.18.0.x'
```

This was a useful distinction.

The problem was no longer networking.

It was database authentication.

The configured MySQL user was:

```text
task_app
```

while the backend was configured with:

```text
task-app
```

The difference was:

```text
task_app
    ^
underscore
```

versus:

```text
task-app
    ^
hyphen
```

After correcting the backend configuration to:

```text
DB_USER=task_app
```

the backend could authenticate with MySQL.

---

# Key Docker Concepts Demonstrated

## Image vs Container

A Docker **image** is the packaged application.

Example:

```text
tessyokoloani/three-tier-backend:latest
```

A Docker **container** is a running instance of that image.

Example:

```text
task-manager-backend
```

Therefore:

```text
Image
  ↓
docker run
  ↓
Container
```

---

## Docker Port Mapping

The syntax:

```bash
-p HOST_PORT:CONTAINER_PORT
```

For the backend:

```bash
-p 3000:3000
```

means:

```text
AWS/Linux Host :3000
        │
        ▼
Backend Container :3000
```

For the frontend:

```bash
-p 80:5173
```

means:

```text
AWS/Linux Host :80
       │
       ▼
Frontend Container :5173
```

---

# CI/CD Pipeline

The project uses GitHub Actions to automate Docker image creation and publishing.

Current pipeline:

```text
Developer
    │
    │ git push
    ▼
GitHub
    │
    ▼
GitHub Actions
    │
    ├── Checkout repository
    │
    ├── Setup Node.js 22
    │
    ├── npm ci
    │
    ├── npm test
    │
    ▼
Tests pass
    │
    ▼
Docker Buildx
    │
    ├── Build backend image
    │
    └── Build frontend image
    │
    ▼
Docker Hub
```

The workflow is located at:

```text
.github/workflows/docker-publish.yml
```

---

# GitHub Actions Workflow

The workflow performs two major stages.

### Stage 1: Test

```yaml
test:
  runs-on: ubuntu-latest
```

It:

1. Checks out the repository.
2. Installs Node.js 22.
3. Runs `npm ci`.
4. Runs the backend tests.

### Stage 2: Build and Push

```yaml
build-and-push:
  needs: test
```

The `needs` keyword creates a dependency between the jobs.

Therefore:

```text
test
 │
 │ success
 ▼
build-and-push
```

If the tests fail, the Docker images are not pushed.

---

# Docker Hub Authentication

The workflow uses GitHub repository secrets:

```text
DOCKERHUB_USERNAME
DOCKERHUB_TOKEN
```

These are referenced by GitHub Actions:

```yaml
username: ${{ secrets.DOCKERHUB_USERNAME }}
password: ${{ secrets.DOCKERHUB_TOKEN }}
```

Credentials are not stored directly in the workflow file.

---

# Current CI/CD Status

### Completed

* [x] Node.js backend
* [x] Frontend application
* [x] MySQL database
* [x] Docker containers
* [x] Docker images
* [x] Docker Hub repositories
* [x] Custom Docker network
* [x] Container-to-container DNS
* [x] Container-to-container TCP connectivity
* [x] Persistent MySQL volume
* [x] Backend authentication with MySQL
* [x] GitHub Actions testing
* [x] Docker image build
* [x] Docker Hub image publishing

### Next Stage

The next stage is automated deployment:

```text
GitHub
   │
   ▼
GitHub Actions
   │
   ├── Test
   ├── Build
   ├── Push to Docker Hub
   │
   ▼
AWS Server
   │
   ├── Pull new images
   ├── Replace application containers
   └── Start updated application
```

The eventual goal is:

```bash
git push origin main
```

to trigger the complete deployment process.

---

# Lessons Learned

This project demonstrates several practical DevOps and cloud engineering concepts.

### 1. Containers do not automatically share application networking

Containers need to be connected to the appropriate Docker network before they can communicate using Docker DNS names.

### 2. `localhost` has container-specific meaning

Inside the backend container:

```text
localhost
```

means the backend container itself.

The database hostname must therefore be:

```text
mysql
```

when MySQL is running as another container on the same network.

### 3. Error messages identify different layers of failure

For example:

```text
ENOTFOUND mysql
```

indicates a DNS/networking problem.

Whereas:

```text
Access denied for user
```

indicates that networking is working but database authentication is failing.

### 4. Stateful and stateless services should be treated differently

The database contains persistent application data.

The backend and frontend containers are replaceable application components.

This distinction becomes important when designing automated deployments.

### 5. CI and CD are separate concerns

**Continuous Integration (CI):**

```text
Code
 ↓
Test
 ↓
Validate
```

**Continuous Delivery/Deployment (CD):**

```text
Validated Code
 ↓
Build
 ↓
Publish
 ↓
Deploy
```

This project is being built incrementally so each stage can be tested before adding the next one.

---

# Project Goal

The ultimate objective is to demonstrate a production-oriented deployment workflow where a code change can move from:

```text
Developer
    ↓
GitHub
    ↓
Automated Tests
    ↓
Docker Build
    ↓
Docker Hub
    ↓
AWS
    ↓
Running Application
```

without manually rebuilding and restarting the application containers.

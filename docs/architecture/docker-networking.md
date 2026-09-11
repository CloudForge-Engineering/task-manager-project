# Docker Networking Architecture — Three-Tier Task Manager

**Project:** Three-Tier Task Manager
**Component:** Local Docker Environment
**Network:** `three-tier-network`
**Network Driver:** User-defined bridge
**CIDR:** `172.20.0.0/16`

---

## 1. Purpose

The Docker networking design provides controlled communication between the application's containers while minimizing unnecessary exposure of internal services.

The architecture separates:

* Frontend traffic
* Backend/API traffic
* Database traffic

The backend communicates with MySQL through Docker's internal network using the MySQL service name rather than a hard-coded container IP address.

The database is intentionally **not published to the host machine**.

This follows the security principle:

> **Only expose a service where exposure is required.**

---

# 2. Network Architecture

The application uses a **user-defined Docker bridge network** named:

```text
three-tier-network
```

The network uses:

```text
172.20.0.0/16
```

Conceptually:

```text
                         HOST MACHINE
                     Fedora Linux 44
                            │
                            │
                 ┌──────────▼──────────┐
                 │ three-tier-network  │
                 │   Docker Bridge     │
                 │   172.20.0.0/16     │
                 │                     │
                 │ ┌─────────────────┐ │
                 │ │    Frontend     │ │
                 │ │   Container     │ │
                 │ └────────┬────────┘ │
                 │          │          │
                 │          ▼          │
                 │ ┌─────────────────┐ │
                 │ │     Backend     │ │
                 │ │   Container     │ │
                 │ └────────┬────────┘ │
                 │          │          │
                 │       TCP/3306      │
                 │          │          │
                 │          ▼          │
                 │ ┌─────────────────┐ │
                 │ │      MySQL      │ │
                 │ │    Container    │ │
                 │ └─────────────────┘ │
                 │                     │
                 └─────────────────────┘
```

The important boundary is that the containers communicate through the Docker network rather than requiring the database to be exposed through a host port.

---

# 3. User-Defined Bridge Network

## What is it?

A user-defined bridge network is a private logical network created and managed by Docker.

Our project uses:

```text
three-tier-network
```

instead of relying on Docker's default `bridge` network.

Docker recommends user-defined bridge networks because they provide better isolation and automatic container name resolution.

Example:

```bash
docker network create \
  --driver bridge \
  --subnet 172.20.0.0/16 \
  three-tier-network
```

Verify:

```bash
docker network ls
```

Inspect:

```bash
docker network inspect three-tier-network
```

---

# 4. Why `172.20.0.0/16`?

The Docker network uses:

```text
172.20.0.0/16
```

This provides a private IPv4 address space for containers connected to the network.

The `/16` provides a large address range:

```text
Network:       172.20.0.0
Mask:          255.255.0.0
Range:         172.20.0.0 – 172.20.255.255
```

Docker dynamically allocates container addresses from this network.

We therefore do **not** need to manually assign an IP address to every container.

The specific container IP should not be treated as part of the application's configuration.

---

# 5. Docker DNS

One of the major advantages of the user-defined bridge network is Docker's embedded DNS.

Containers connected to a custom network can resolve other containers by name.

Docker provides an embedded DNS server for containers attached to custom networks.

Therefore, the backend does not need to know something like:

```text
172.20.0.5
```

Instead, it can use:

```text
mysql
```

Docker resolves:

```text
mysql
   ↓
Docker embedded DNS
   ↓
current MySQL container IP
```

This is **service-name discovery**.

---

# 6. Service-Name Discovery — `mysql`

The MySQL service is identified using:

```text
mysql
```

The backend's database configuration therefore uses:

```text
DB_HOST=mysql
```

rather than:

```text
DB_HOST=172.20.0.5
```

For example:

```text
DB_HOST=mysql
DB_PORT=3306
DB_NAME=task_manager
DB_USER=task_app
```

The important architectural principle is:

> **Applications should depend on stable service names rather than ephemeral container IP addresses.**

Docker Compose also uses service names for this type of container-to-container discovery.

---

# 7. Ephemeral Container IP Addresses

A container may receive an address such as:

```text
172.20.0.2
```

while another container may receive:

```text
172.20.0.3
```

However, these addresses should be considered **ephemeral**.

If a container is removed and recreated, Docker may assign it a different IP address.

For example:

```text
First deployment:

mysql → 172.20.0.3

Container recreated:

mysql → 172.20.0.5
```

The backend does not need to change.

It continues to connect to:

```text
mysql:3306
```

Docker DNS resolves the current address.

This makes the architecture resilient to container recreation.

---

# 8. Backend → MySQL Communication

The backend communicates with MySQL using:

```text
Protocol: TCP
Destination: mysql
Port: 3306
```

The traffic flow is:

```text
Backend Container
       │
       │ DNS lookup: mysql
       ▼
Docker Embedded DNS
       │
       │ resolves current MySQL IP
       ▼
MySQL Container
       │
       │ TCP/3306
       ▼
MySQL Database
```

The backend therefore establishes a normal TCP connection to:

```text
mysql:3306
```

The connection remains entirely within the Docker networking environment.

---

# 9. Internal Ports vs Published Ports

This distinction is critical.

## Internal container port

MySQL listens on:

```text
3306
```

inside its container.

The backend can access:

```text
mysql:3306
```

because both containers are connected to the same Docker network.

There is no requirement to publish port 3306 to the host.

---

## Published port

A published port creates a mapping between a host port and a container port.

For example:

```bash
-p 3306:3306
```

means:

```text
HOST:3306
     │
     ▼
CONTAINER:3306
```

Docker port publishing makes a container port available through the host's network interfaces, depending on the binding configuration.

---

# 10. Database Is NOT Exposed to the Host

The MySQL container deliberately does **not** use:

```yaml
ports:
  - "3306:3306"
```

Instead, MySQL exposes its port only to other containers that are connected to:

```text
three-tier-network
```

Conceptually:

```text
                  HOST
                   │
                   │
              ❌ 3306
                   │
                   X
                   │
          ┌────────▼────────┐
          │ MySQL Container │
          │                 │
          │    TCP/3306     │
          └────────▲────────┘
                   │
                   │
            Docker Network
                   │
          ┌────────┴────────┐
          │ Backend         │
          │ Container       │
          └─────────────────┘
```

Therefore:

```text
Backend → mysql:3306     ✅
Host → localhost:3306   ❌
```

This is an intentional security decision.

Docker's documentation notes that ports used for communication between containers on the same network do not need to be published to clients outside that network.

---

# 11. Why the Backend Does Not Need MySQL's Host Port

A common misconception is:

> "If MySQL uses port 3306, I must expose port 3306 on my computer."

That is incorrect.

There are two separate networking contexts:

### Host → Container

Requires port publishing when the host needs to initiate access through the host's network.

Example:

```text
localhost:8080
      │
      ▼
backend:3000
```

### Container → Container

Does not require publishing when both containers are on the same Docker network.

Example:

```text
backend
   │
   │ mysql:3306
   ▼
mysql
```

The second connection is internal to the Docker network.

---

# 12. Port Exposure Model

For this project, the intended model is:

| Service  |   Container Port |                          Host Published Port | Purpose                         |
| -------- | ---------------: | -------------------------------------------: | ------------------------------- |
| Frontend | Application port |           Yes, if browser access is required | Host/browser access             |
| Backend  |           `3000` | Yes, if host/browser/API testing requires it | API access                      |
| MySQL    |           `3306` |                                       **No** | Internal database communication |

The database therefore has the smallest exposure boundary.

---

# 13. Least-Exposure Principle

The networking design follows the security principle:

> **Least exposure: expose only what must be accessed from outside the service boundary.**

The database does not need to be accessed directly by:

* The browser
* The host operating system
* External clients
* Other unrelated Docker networks

The backend is the component that requires database access.

Therefore:

```text
Frontend
    │
    ▼
Backend
    │
    ▼
MySQL
```

rather than:

```text
Frontend ───────► MySQL
Host ───────────► MySQL
External Client ─► MySQL
Backend ────────► MySQL
```

This reduces the number of possible paths to the database.

---

# 14. Security Rationale

The database is the most sensitive component of the local three-tier architecture because it contains application state.

Publishing MySQL would unnecessarily increase its attack surface.

For example:

```yaml
# Avoid

mysql:
  ports:
    - "3306:3306"
```

because this creates a host-level path to the database.

Instead:

```yaml
# Preferred

mysql:
  networks:
    - three-tier-network
```

The backend can still connect:

```text
mysql:3306
```

because network membership provides the required connectivity.

Docker's bridge networking model provides isolation between separate user-defined networks, while containers on the same network can communicate with one another.

---

# 15. Architectural Decision

### Decision

Use a dedicated user-defined bridge network:

```text
three-tier-network
```

with:

```text
CIDR: 172.20.0.0/16
```

All application containers that require communication will join this network.

The backend will discover MySQL using:

```text
mysql
```

rather than a container IP.

MySQL will listen internally on:

```text
3306
```

but port `3306` will **not** be published to the host.

### Rationale

This design provides:

1. **Network isolation**
2. **Automatic DNS-based service discovery**
3. **Independence from ephemeral container IPs**
4. **Simple backend-to-database connectivity**
5. **Reduced database exposure**
6. **A clear security boundary**
7. **Closer alignment with production networking principles**

---

# 16. Validation Commands

## Check the network

```bash
docker network ls
```

Expected:

```text
three-tier-network
```

---

## Inspect the network

```bash
docker network inspect three-tier-network
```

Confirm:

```text
Driver: bridge
Subnet: 172.20.0.0/16
```

and verify that the expected containers are connected.

---

## Check container IPs

```bash
docker inspect mysql
```

The container will have an IP from:

```text
172.20.0.0/16
```

Do not use this IP as the application's database hostname.

---

## Test DNS from the backend

From the backend container:

```bash
getent hosts mysql
```

Expected behavior:

```text
172.20.x.x    mysql
```

The exact IP may change when the MySQL container is recreated.

---

## Test TCP/3306

From the backend container:

```bash
nc -zv mysql 3306
```

A successful result demonstrates that:

```text
backend → mysql:3306
```

is reachable.

---

## Confirm MySQL is not published

Run:

```bash
docker ps
```

Check the MySQL container's `PORTS` column.

The desired state is that MySQL does **not** show:

```text
0.0.0.0:3306->3306/tcp
```

or:

```text
:::3306->3306/tcp
```

---

# 17. Key Learning Points

### 1. Container IPs are infrastructure details

Do not build application configuration around:

```text
172.20.0.x
```

Use:

```text
mysql
```

instead.

### 2. DNS provides the abstraction layer

The backend knows:

```text
mysql
```

Docker knows:

```text
mysql → current container IP
```

### 3. Internal communication does not require published ports

The backend can reach:

```text
mysql:3306
```

without:

```text
3306:3306
```

### 4. Published ports increase exposure

Publishing:

```text
3306:3306
```

creates a host-level access path that the application does not require.

### 5. Network design is part of security

The Docker network is not merely a mechanism for making containers communicate.

It defines **who can communicate with whom and which services need to be reachable from outside the container network.**

---

# 18. Final Architecture Principle

The project's Docker networking follows this model:

```text
                  OUTSIDE
                     │
                     │
              Published ports
                     │
                     ▼
             ┌───────────────┐
             │   Frontend    │
             └───────┬───────┘
                     │
                     ▼
             ┌───────────────┐
             │    Backend    │
             └───────┬───────┘
                     │
                  TCP/3306
                     │
                     │
        ┌────────────▼────────────┐
        │  three-tier-network     │
        │      172.20.0.0/16      │
        │                          │
        │  Docker Embedded DNS     │
        │                          │
        │  mysql → ephemeral IP   │
        │                          │
        │       ┌──────────┐       │
        │       │  MySQL   │       │
        │       │  :3306   │       │
        │       └──────────┘       │
        └──────────────────────────┘
                     │
                     X
              NOT published
              to host :3306
```

**Core principle:**

> **Use Docker networking to provide internal connectivity, Docker DNS to provide stable service discovery, and port publishing only where external access is actually required.**

This gives the Three-Tier Task Manager a networking model that is simple for development while teaching the same fundamental concepts used in more advanced container and cloud architectures.

# Chaos Commander - Backend Service

## 1. General Info

This repository contains the backend logic for the **Chaos Commander** project. It serves as the central control unit that orchestrates  Agents and facilitates the communication flow between the system and the user (via logs and commands).

**Primary Responsibilities:**
* **Agent Orchestration:** Manages the lifecycle and commands sent to distributed agents.
* **Client Interface:** Facilitates interaction between the user (Frontend) and the Agents.
* **Data Persistence:** Handles all database operations (reading/writing configurations, logs, and state).

## 2. Environment Variables

To run the application locally, ensure a `.env` file is present in the root directory (this file is git-ignored for security).

| Variable | Description | Default |
| :--- | :--- | :--- |
| `PORT` | The port number on which the server listens. | `3000` (example) |

## 3. Project Structure

The root directory contains essential configuration files (`package.json`, `tsconfig.json`, `.gitignore`, etc.). The core application logic is located within the `src` directory.

**Source Layout (`src/`):**

* **`index.ts`**: The application entry point; initializes the server and global configurations.
* **`controllers/`**: Contains the business logic and handles the behavior for specific API endpoints.
* **`routes/`**: Defines the API route paths and maps them to their respective controllers.
* **`middleware/`**: Scripts that intercept and process requests before they reach the controllers (e.g., validation, authentication).

## 4. Middleware

Currently, no custom middleware is configured. Standard middleware (e.g., CORS, Body Parser) will be documented here as added.

## 5. Database & ORM

This project uses **Prisma** as the ORM. The schema supports Multi-tenancy (via Organizations) and uses UUIDs for ID fields to ensure compatibility with external Identity Providers (Keycloak).

## 6. Data Seeding

To verify the system functionality, a seeding script is available. This script populates the database with:

* A demo Organization.
* An Admin User (simulating a Keycloak UUID).
* An Agent with associated Containers.
* An Attack Job history log.

### How to run:
```
npm run seed
```

Note: This script clears existing data before inserting new records to ensure a clean state.

## 7. Authentication & Authorization

The project uses **OpenID Connect (OIDC)** via Keycloak for authentication.

### Authentication Flow (JWT)
1.  **Identity Source:** Keycloak manages user credentials.
2.  **Verification:** The `authenticateUser.ts` verifies the JWT signature using Keycloak's public keys (JWKS).
3.  **User Sync (JIT):** Upon successful token verification, the user identity (UUID, email, username, roles) is synchronized ("upserted") into the local PostgreSQL database using `auth_service.ts`. This ensures data integrity for audit logs and relationships.

### Role-Based Access Control (RBAC)
Authorization is handled by `authenticateUser.ts` which checks if the user possesses the required role.

**Available Roles:**
* `VIEWER`: Read-only access (Dashboards, Logs).
* `ATTACKER`: Can start/stop experiments.
* `ADMIN`: Full access (System config, User management).

**Technical Implementation:**
Roles are passed from Keycloak in the JWT claim `realm_access.roles` and mapped to the local Prisma `UserRole` Enum.

## 8. Middleware

### Auth Middleware (User)
* Intercepts HTTP requests looking for `Authorization: Bearer <token>`.
* Validates JWT against Keycloak Issuer.
* Syncs user data to DB.
* Attaches `req.user` (Prisma entity) to the request context.

### Agent Authorzation

* middleware for `internal` endpoints
* checks for `x-agent-secret` in Request's Headers
* checks if there is any Agent with that API Key

## 9. API Endpoints

### Service Status

* **URL:** `/`
* **Method:** `GET`
* **Description:** Returns a simple confirmation message to verify the server is running.

## Internal Agent API (Protected)

### Health Check
Checks the connectivity to the Database.

* **URL:** `/health`
* **Method:** `GET`
* **Description:** Verifies if the Prisma Client can successfully query the database

### Post Heartbeat

* **URL:** `api/v1/internal/heartbeat`
* **Method:** `POST`
* **Description:** The endpoint an Agent uses to show that it's still responding.

### Post Log Updates
* **URL:** `api/v1/internal/log-updates`
* **Method:** POST
* **Description:** Appends execution logs to an active job. Safe append-only logic.

## Frontend API (Dashboard)

### Dashboard Stats
* **URL:** `api/v1/frontend/dashboard`
* **Method:** `GET`
* **Description:** Returns high-level metrics for widgets (Online Agents, Running Attacks, Recent Activity).

## Agents Management

* **URL:** `api/v1/frontend/agents`
* **Method:** `GET` 
* **Description:** List all agents with computed status (ONLINE/OFFLINE).

* **URL:** `api/v1/agents/:id`
* **Method:** `GET / DELETE` 
* **Description:** GET - Detailed view of an agent (includes container list)
                   DELETE - Removes an agent

### Attacks

* **URL:** `api/v1/frontend/experiments`
* **Method:** `GET` 
* **Description:** List historical jobs (with pagination)

* **URL:** `api/v1/frontend/experiments/:id`
* **Method:** `GET` 
* **Description:** Full details including full logs and configuration.

* **URL:** `api/v1/frontend/experiments/:id`
* **Method:** `POST` 
* **Description:** Start a new attack. Sets job status to `PENDING`

* **URL:** `api/v1/frontend/experiments/:id/stop`
* **Method:** `POST` 
* **Description:** Sets job status to `STOP_REQUESTED`

## 8. Cron Job

### **Agent Online/Offline check**

A job that periodically checks if an agent is offline (if its "last_heartbeat" field is older than 30 sec)

## 9. Testing Strategy

Automated testing is implemented using **Jest** and **Supertest**, achieving over **50% code coverage**.

* **Approach:** Integration tests for API endpoints and Unit tests for business logic (Auth/RBAC).
* **Isolation:** Database (Prisma) and Authentication services are mocked; tests run without external dependencies.
* **Manual Testing:** An APIDog collection is provided for manual endpoint verification.

### Running Tests
```bash
npm test
```
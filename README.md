# ChaO(p)s 🌪️

ChaO(p)s is a cloud-native Chaos Engineering platform designed to stress-test system resilience through automated, controlled sabotage. Moving beyond standard web applications, this project simulates real-world infrastructure failures to validate auto-recovery mechanisms and zero-downtime deployment strategies.

At the heart of the platform is a specialized "Saboteur Agent" deployed directly onto target Virtual Machines. By binding to the host's infrastructure, the agent actively hunts, monitors, and intentionally terminates containerized workloads. This allows engineers to observe how the backend APIs and frontend interfaces handle sudden state changes and traffic routing during an active attack. The entire ecosystem—from the React UI and Prisma-backed API to the hybrid cloud infrastructure—is fully automated and managed as code.

## 🚀 Tech Stack Highlights

- **Docker & Chaos Execution:** Serves as both the hosting environment and the primary attack vector. The Saboteur Agent mounts the host's `/var/run/docker.sock`, gaining root-level visibility over the VM's containers to execute targeted chaos experiments (e.g., random container termination based on `com.agent.is-saboteur` labels). Furthermore, the custom Dockerfiles are heavily optimized for the CI/CD lifecycle—utilizing multi-stage builds, strict layer caching, and minimal base images to drastically reduce build times and ensure the pipeline can recover an "attacked" environment in seconds.
- **Terraform:** Infrastructure as Code (IaC) used to provision Azure virtual machines, configure networking, and manage Cloudflare DNS/Pages simultaneously.
- **Ansible:** Dynamic configuration management. It automatically ingests Terraform outputs to harden Linux servers, install Docker, and bootstrap authentication systems.
- **GitLab CI/CD:** The deployment engine handling intelligent pipeline execution. It injects dynamic environment variables to safely run both `dev` and `prod` environments concurrently on the same host without port conflicts.
- **Cloudflare:** Global edge network delivering the frontend application via Direct Upload, alongside managing DNS routing and SSL termination.
- **Azure:** Cloud provider hosting the core backend services, Keycloak authentication server, and a secure VPN gateway.
- **React 19 & Vite (TypeScript):** Frontend stack optimized for speed, utilizing TailwindCSS for styling and Vitest for unit testing.
- **Node.js & Prisma (TypeScript):** Backend architecture providing robust REST APIs and database ORM mapping.
- **Keycloak:** Centralized Identity and Access Management (IAM), handling OpenID Connect (OIDC), Role-Based Access Control (RBAC), and dynamic CORS origin validation.

---

## 🧩 System Architecture & Core Modules

### 1. The Chaos Agent (The Saboteur)

To simulate real-world system failures, this specialized Node.js service runs directly on the target infrastructure. It acts as the execution arm for automated chaos engineering experiments. By communicating directly with the Docker Engine API, it identifies active workloads and aggressively throttles resources or outright kills containers to test the system's resilience and the CI/CD auto-recovery loop.

### 2. Backend API (Environment Isolation)

A Node.js/TypeScript service that securely connects to the database via Prisma and validates user tokens against the Keycloak issuer. Designed to withstand the chaos agent, the GitLab CI/CD pipeline dynamically injects context-specific variables (such as `PORT`, `NODE_ENV`, and `ALLOWED_ORIGIN`) at build time. This allows the `dev` and `prod` containers to run side-by-side on the same Azure VM using `--network host`, strictly isolated by dynamically assigned ports and container names.

### 3. Infrastructure Automation (The Backbone)

The infrastructure is completely reproducible. Terraform spins up a secure Azure Virtual Network, provisioning a VPN Gateway and a primary compute node. Ansible takes over the configuration layer by reading a dynamically generated inventory file, securing the nodes via SSH, configuring Keycloak, and preparing the Docker engine for the Saboteur Agent.

### 4. Frontend Application (Edge Delivery)

A highly responsive React application bundled with Vite, featuring seamless Keycloak integration. Instead of traditional server hosting, the frontend relies on a modern serverless deployment strategy. The GitLab runner executes the build process, bakes the environment variables directly into the static assets, and uses the `wrangler` CLI to push the output directly to Cloudflare's global edge network.

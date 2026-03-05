# ChaOps Infrastructure

This directory contains the Infrastructure as Code (IaC) configuration for the ChaOps project. The provisioning is handled by **Terraform** and the configuration management by **Ansible**.

## Architecture Overview

The infrastructure is primarily hosted on **Microsoft Azure**, with DNS and frontend hosting managed via **Cloudflare**.

The design follows a secure hub-and-spoke-like pattern, utilizing a public-facing VPN Gateway/Proxy server that protects internal resources isolated in a private subnet.

### 1. Network Topology (Azure)

- **Virtual Network (VNet):** A VNet (`10.0.0.0/16`) contains two main subnets:
  - **Public Subnet (`10.0.2.0/24`):** Hosts the VPN Gateway. This subnet has a Network Security Group (NSG) that explicitly allows inbound traffic on SSH (22), HTTP/HTTPS (80, 443), and WireGuard (UDP 51820).
  - **Private Subnet:** Completely isolated from direct incoming internet traffic. Its outbound internet traffic is purposefully routed through the VPN Gateway via an Azure Route Table.

### 2. Compute Resources

- **VPN Gateway (`chaos-vpn-gateway`):**
  - **Specs:** `Standard_B1s` Ubuntu Server VM inside the Public Subnet.
  - **Role:** Acts as the primary ingress point, reverse proxy, and NAT router. It has a public static IP address and IP forwarding enabled.
- **Main Server (`main-server`):**
  - **Specs:** `Standard_B1s` Ubuntu Server VM inside the Private Subnet.
  - **Role:** Executes internal core application workloads (like Keycloak authentication and backend services). It lacks a public IP, ensuring it cannot be reached directly from the internet.

### 3. DNS and Edge (Cloudflare)

- **DNS Records:** Cloudflare manages the domain, automatically mapping subdomains (like VPN, Keycloak, Backend) to the Public IP of the VPN Gateway.
- **Frontend Hosting:** Due to Azure Student Subscription limitations with Static Web Apps, the static SPA frontend (`chaos-frontend`) is hosted entirely on **Cloudflare Pages**.

## Configuration & Management (Ansible)

Once Terraform provisions the foundational Azure VMs and networking, it dynamically generates an inventory file (`inventory.ini`) and variables (`group_vars/vpn_gateway.yml`) that are handed off to Ansible.

The `vpn_gateway` Ansible role heavily configures the Gateway VM with the following services:

- **WireGuard (`wg-easy`):** Deployed inside a Docker container. It grants encrypted VPN access for administrators/developers to reach the private `main-server` and manage workloads securely.
- **NAT Routing (iptables):** Ansible explicitly configures iptables `MASQUERADE` and `FORWARD` rules. Because the private subnet routes its `0.0.0.0/0` traffic to the Gateway VM, these iptables rules allow the isolated `main-server` to download updates and packages from the internet without being exposed.
- **Reverse Proxy (Nginx) & SSL (Certbot):** Nginx routes external HTTP/HTTPS traffic to the correct downstream services (such as the backend or Keycloak residing on the `main-server`). SSL/TLS certificates are automatically provisioned using Let's Encrypt via Certbot.

## Deployment Workflow

1. Configure variables in `Terraform/terraform.tfvars`.
2. Run `terraform apply` to provision the Azure Virtual Network, VMs, Cloudflare DNS, and establish routing.
3. Terraform will generate the `infrastructure/Ansible/inventory.ini` and specific group variables.
4. Run the Ansible playbook (`ansible-playbook -i inventory.ini site.yml`) to configure the VPN gateway, setup Docker, WireGuard, Nginx, NAT masquerading, and SSL certificates.

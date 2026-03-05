variable "subscription_id" {
  description = "Subscription ID"
  type        = string
  default     = "-" # default value, change in terraform.tfvars
}

variable "location" {
  description = "Azure Region"
  type        = string
  default     = "eastus" # default value, change in terraform.tfvars
}

variable "cloudflare_api" {
  description = "Cloudflare API Token"
  type        = string
  default     = "-" # default value, change in terraform.tfvars
}

variable "gateway_subdomain" {
  description = "Desired DNS name for the VPN server"
  type        = string
  default     = "vpn"
}

variable "keycloak_subdomain" {
  description = "Desired DNS name for Keycloak"
  type        = string
  default     = "keycloak"
}

variable "backend_subdomain" {
  description = "Desired DNS name for the backend server"
  type        = string
  default     = "backend"
}

variable "frontend_subdomain" {
  description = "Desired DNS name for the frontend (Cloudflare CNAME pointing to SWA)"
  type        = string
  default     = "app"
}

variable "domain_name" {
  description = "Domain name managed in Cloudflare"
  type        = string
  default     = "example.com"
}

variable "zone_id" {
  description = "Cloudflare Zone ID for the domain"
  type        = string
  default     = "-"
}

variable "account_id" {
  description = "Cloudflare Account ID"
  type        = string
  default     = "-"
}

variable "create_dns_record" {
  description = "Whether to create a Cloudflare DNS record for the VPN server"
  type        = bool
  default     = false
}

variable "vm_user" {
  description = "Username for the VM"
  type        = string
  default     = "user"
}

variable "private_key_path" {
  description = "Path to the private SSH key"
  type        = string
  default     = "~/.ssh/vpn_vm_key"
}

variable "public_key_path" {
  description = "Path to the public SSH key"
  type        = string
  default     = "~/.ssh/vpn_vm_key.pub"
}

variable "gateway_private_ip" {
  description = "Private IP address for the VPN gateway"
  type        = string
  default     = "10.0.2.1"
}

variable "main_vm_private_ip" {
  description = "Private IP address for the main server VM"
  type        = string
  default     = "10.0.3.1"
}

variable "wg_password_hash" {
  description = "Private IP address for the main server VM"
  type        = string
}
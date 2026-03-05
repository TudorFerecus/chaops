variable "prefix" {
  description = "Prefix for naming resources"
  type        = string
}

variable "location" {
  description = "Azure location for resources"
  type        = string
}

variable "resource_group_name" {
  description = "Resource Group Name"
  type        = string
}

variable "private_subnet_cidr" {
  description = "CIDR block for private subnet"
  type        = string
  default     = "10.0.3.0/24"
}

variable "internal_dns_zone_name" {
  description = "Internal DNS Zone Name"
  type        = string
  default     = "eestec.internal"
}

variable "gateway_private_ip" {
  description = "Private IP address for the VPN gateway"
  type        = string
  default     = null
}

variable "tags" {
  description = "Tags to apply to resources"
  type        = map(string)
  default     = {}
}
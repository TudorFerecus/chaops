variable "zone_id" {
    description = "The Cloudflare Zone ID where the DNS record will be created."
    type        = string
}

variable "subdomain_name" {
    description = "The subdomain name for the DNS record."
    type        = string
}

variable "content" {
    description = "The content of the DNS record (e.g., IP address or CNAME target)."
    type        = string
}

variable "record_type" {
    description = "The DNS record type (e.g., A, CNAME)."
    type        = string
    default     = "A"
}

variable "ttl" {
    description = "The TTL (Time to Live) for the DNS record."
    type        = number
    default     = 300
}

variable "proxied" {
  description = "Dacă traficul trece prin proxy-ul Cloudflare (CDN/WAF)"
  type        = bool
  default     = false
}
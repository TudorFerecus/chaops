terraform {
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~> 5"
    }
  }
}


resource "cloudflare_dns_record" "cloudflare_record" {
    zone_id = var.zone_id
    name    = var.subdomain_name
    content = var.content
    type    = var.record_type
    proxied = var.proxied
    ttl     = var.ttl
}
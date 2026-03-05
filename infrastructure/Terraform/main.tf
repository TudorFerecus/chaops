terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 4.0"
    }

    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~> 5"
    }
  }
}

provider "azurerm" {
  features {

    resource_group {
      prevent_deletion_if_contains_resources = false
    }
  }

  skip_provider_registration = true

  subscription_id = var.subscription_id
}

provider "cloudflare" {
  api_token = var.cloudflare_api
}

resource "azurerm_resource_group" "main" {
  name = "main-vpn-rg"

  location = var.location
}

resource "azurerm_public_ip" "vpn_gateway_ip" {
  name                = "vpn-gateway-ip"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name
  allocation_method   = "Static"
  sku                 = "Standard"
}

module "network" {
  source              = "./modules/networking"
  prefix              = "chaos"
  resource_group_name = azurerm_resource_group.main.name
  location            = azurerm_resource_group.main.location
  gateway_private_ip  = var.gateway_private_ip
}

module "vm-vpn" {
  source               = "./modules/compute"
  vm_name              = "chaos-vpn-gateway"
  resource_group_name  = azurerm_resource_group.main.name
  location             = azurerm_resource_group.main.location
  vm_size              = "Standard_B1s"
  vm_user              = var.vm_user
  public_key_path      = var.public_key_path
  public_ip_id         = azurerm_public_ip.vpn_gateway_ip.id
  private_ip_address   = var.gateway_private_ip
  subnet_id            = module.network.public_subnet_id
  enable_ip_forwarding = true
  tags                 = { role = "vpn", env = "prod" }
}

module "vm-main" {
  source              = "./modules/compute"
  vm_name             = "main-server"
  resource_group_name = azurerm_resource_group.main.name
  location            = azurerm_resource_group.main.location
  vm_size             = "Standard_B1s"
  vm_user             = var.vm_user
  public_key_path     = var.public_key_path
  public_ip_id        = null
  private_ip_address  = var.main_vm_private_ip
  subnet_id           = module.network.private_subnet_id
  tags                = { env = "prod" }
}

resource "local_file" "ansible_inventory" {
  filename = "${path.module}/../Ansible/inventory.ini"
  content = templatefile("${path.module}/inventory.tftpl", {
    vm_ip            = azurerm_public_ip.vpn_gateway_ip.ip_address
    vm_user          = var.vm_user
    private_key_vpn  = var.private_key_path
    record_link      = var.create_dns_record ? "${var.gateway_subdomain}.${var.domain_name}" : azurerm_public_ip.vpn_gateway_ip.ip_address
    main_private_ip  = module.vm-main.private_ip
    main_vm_user     = var.vm_user
    main_private_key = var.private_key_path

  })
}

resource "local_file" "ansible_vpn_vars" {
  filename = "${path.module}/../Ansible/group_vars/vpn_gateway.yml"
  
  content = yamlencode({
    web_password = var.wg_password_hash
    private_subnet_cidr = module.network.private_subnet_cidr
    enable_dns = var.create_dns_record

    proxy_sites = [
      {
        name          = "${var.gateway_subdomain}.${var.domain_name}"
        private_ip    = "127.0.0.1"
        port          = 51821
        ssl_cert_name = "${var.gateway_subdomain}.${var.domain_name}"
      },
      {
        name          = "${var.keycloak_subdomain}.${var.domain_name}"
        private_ip    = module.vm-main.private_ip
        port          = 8080
        ssl_cert_name = "${var.keycloak_subdomain}.${var.domain_name}"
      },
      {
        name          = "${var.backend_subdomain}.${var.domain_name}"
        private_ip    = "127.0.0.1"
        port          = 8080
        ssl_cert_name = "${var.backend_subdomain}.${var.domain_name}"
      }
    ]
  })
}

# Cloudflare DNS Record

resource "cloudflare_dns_record" "vpn_dns" {
  count = var.create_dns_record ? 1 : 0
  zone_id = var.zone_id
  name    = var.gateway_subdomain
  content = azurerm_public_ip.vpn_gateway_ip.ip_address
  type    = "A"
  proxied = false
  ttl     = 60
}

resource "cloudflare_dns_record" "keycloak_dns" {
  count = var.create_dns_record ? 1 : 0
  zone_id         = var.zone_id
  name            = var.keycloak_subdomain
  content         = "${var.gateway_subdomain}.${var.domain_name}"
  type            = "CNAME"
  proxied         = false
  ttl             = 300
}

resource "cloudflare_dns_record" "backend_dns" {
  count = var.create_dns_record ? 1 : 0
  zone_id         = var.zone_id
  name            = var.backend_subdomain
  content         = "${var.gateway_subdomain}.${var.domain_name}"
  type            = "CNAME"
  proxied         = false
  ttl             = 300
}

# cloudflare pages because the static web apps on Azure is not available
# in Student Subscription
resource "cloudflare_pages_project" "frontend" {
  account_id        = var.account_id
  name              = "chaos-frontend"
  production_branch = "prod"
}

resource "cloudflare_pages_domain" "frontend_domain" {
  count        = var.create_dns_record ? 1 : 0
  account_id   = var.account_id
  project_name = cloudflare_pages_project.frontend.name
  name         = "${var.frontend_subdomain}.${var.domain_name}"
}

resource "cloudflare_dns_record" "frontend_dns" {
  count   = var.create_dns_record ? 1 : 0
  zone_id = var.zone_id
  name    = var.frontend_subdomain
  content = "${cloudflare_pages_project.frontend.name}.pages.dev"
  type    = "CNAME"
  proxied = true
  ttl     = 1
}
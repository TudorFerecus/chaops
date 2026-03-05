output "public_subnet_id" {
  value = azurerm_subnet.public.id
}

output "private_subnet_id" {
  value = azurerm_subnet.private.id
}

output "private_subnet_cidr" {
  description = "The CIDR block of the private subnet"
  value       = azurerm_subnet.private.address_prefixes[0]
}

output "vnet_id" {
  value = azurerm_virtual_network.vnet.id
}

output "internal_dns_zone_name" {
  value = azurerm_private_dns_zone.internal.name
}
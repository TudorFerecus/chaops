output "vm_id" {
  description = "VM ID"
  value       = azurerm_linux_virtual_machine.vm.id
}

output "private_ip" {
  description = "Private IP Address"
  value       = azurerm_network_interface.nic.private_ip_address
}

output "public_ip" {
  value = var.public_ip_id != null ? azurerm_linux_virtual_machine.vm.public_ip_address : ""
}

output "nic_id" {
  description = "Network Interface ID (useful for additional NSGs)"
  value       = azurerm_network_interface.nic.id
}

output "vm_name" {
  description = "VM Name"
  value       = azurerm_linux_virtual_machine.vm.name
}
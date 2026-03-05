variable "resource_group_name" {
  description = "The name of the resource group in which to create the VM"
  type        = string
}

variable "location" {
  description = "The Azure location where the VM will be created"
  type        = string
}

variable "vm_name" {
  description = "The name of the virtual machine"
  type        = string
  default     = "vm-instance"
}

variable "subnet_id" {
  description = "The ID of the subnet where the VM's network interface will be placed"
  type        = string
}

variable "public_ip_id" {
  description = "The ID of the public IP address to associate with the VM's network interface"
  type        = string
}

variable "private_ip_address" {
  description = "Private IP address to assign to the VM (optional)"
  type        = string
  default     = null
}

variable "vm_size" {
  description = "The size of the virtual machine"
  type        = string
  default     = "Standard_B1s"
}

variable "vm_user" {
  description = "The admin username for the virtual machine"
  type        = string
  default     = "adminuser"
}

variable "public_key_path" {
  description = "The path to the SSH public key for VM access"
  type        = string
}

variable "enable_ip_forwarding" {
  description = "Enable IP forwarding on the network interface"
  type        = bool
  default     = false
}

variable "tags" {
  description = "A map of tags to assign to the resources"
  type        = map(string)
  default     = {}
}
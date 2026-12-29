# Jaringan terisolasi. Port yang dibuka diatur di blok ports pada main.tf
resource "docker_network" "devops_net" {
  name = "net-ope-${var.student_identifier}"

  ipam_config {
    subnet = var.subnet_cidr
  }
}


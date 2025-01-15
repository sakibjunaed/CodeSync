import os
import time
import paramiko
from googleapiclient import discovery
from google.oauth2 import service_account
from datetime import datetime
import logging

logging.basicConfig(level=logging.DEBUG, filename='paramiko_debug.log')

# Configuration Section
PROJECT_ID = "focused-elysium-442621-b2"
ZONE = "us-central1-f"

now = datetime.now()
formatted = now.strftime("-%Y-%m-%d-%H-%M-%S")

INSTANCE_NAME = "quick-launch-instance" + formatted
MACHINE_TYPE = "e2-micro"
IMAGE_FAMILY = "debian-11"
IMAGE_PROJECT = "debian-cloud"
SERVICE_ACCOUNT_FILE = "C:/Users/AdamZ/Desktop/google_cloud_private_key/focused-elysium-442621-b2-dd0e3200d164.json"
SSH_USERNAME = "users/2.718281828nding@gmail.com/sshPublicKeys/748939b72120a94e97bbecd803cb97faa37b84a10cf016f279f99ea8c187bdbe"
SSH_PRIVATE_KEY_PATH = "C:/Users/AdamZ/.ssh/google_compute_engine"  # e.g. ~/.ssh/id_rsa
SOURCE_FILE_PATH = "awsServerEditor.js"
DESTINATION_PATH = "/home/g2_718281828nding/awsServerEditor.js"
STARTUP_SCRIPT = """#!/bin/bash
echo "Hello from startup script!" >> /tmp/hello_startup.txt
sudo apt-get update
sudo apt-get install python3 python3-venv
sudo apt-get install -y nodejs
npm install express cors
node awsServerEditor.js
"""


# 1. Authenticate and build the Compute Engine service
credentials = service_account.Credentials.from_service_account_file(SERVICE_ACCOUNT_FILE)
compute_service = discovery.build('compute', 'v1', credentials=credentials)


# 2. Create a VM instance
def create_instance(project_id, zone, instance_name):
    """
    Create a Compute Engine instance.
    """
    # Machine type URL
    machine_type = f"zones/{zone}/machineTypes/{MACHINE_TYPE}"

    # Source image
    image_response = compute_service.images().getFromFamily(
        project=IMAGE_PROJECT, family=IMAGE_FAMILY
    ).execute()
    source_disk_image = image_response['selfLink']

    # Configure the machine
    config = {
        "name": instance_name,
        "machineType": machine_type,
        "disks": [
            {
                "boot": True,
                "autoDelete": True,
                "initializeParams": {
                    "sourceImage": source_disk_image,
                },
            }
        ],
        "networkInterfaces": [
            {
                "network": "global/networks/default",
                "accessConfigs": [{"type": "ONE_TO_ONE_NAT", "name": "External NAT"}],
            }
        ],
        # Optional: Add a startup script
        "metadata": {
            "items": [
                {"key": "startup-script", "value": STARTUP_SCRIPT}
            ]
        },
        # Optional: Provide service account and scopes
        "serviceAccounts": [
            {
                "email": "default",
                "scopes": [
                    "https://www.googleapis.com/auth/devstorage.read_write",
                    "https://www.googleapis.com/auth/logging.write",
                    "https://www.googleapis.com/auth/monitoring.write",
                    "https://www.googleapis.com/auth/pubsub",
                    "https://www.googleapis.com/auth/service.management.readonly",
                    "https://www.googleapis.com/auth/servicecontrol"
                ]
            }
        ],
        # Labels (optional)
        "labels": {
            "env": "test"
        }
    }

    print(f"Creating instance {instance_name} in {zone}...")
    operation = compute_service.instances().insert(
        project=project_id, zone=zone, body=config
    ).execute()

    return operation

def wait_for_operation(project_id, zone, operation):
    """
    Waits for the given operation to finish.
    """
    print("Waiting for operation to finish...")
    while True:
        result = compute_service.zoneOperations().get(
            project=project_id,
            zone=zone,
            operation=operation["name"]
        ).execute()

        if result["status"] == "DONE":
            if "error" in result:
                raise Exception(result["error"])
            return result
        time.sleep(2)


# 3. Get instance's public IP

def get_instance_external_ip(project_id, zone, instance_name):
    instance = compute_service.instances().get(
        project=project_id, zone=zone, instance=instance_name
    ).execute()
    ip_address = instance["networkInterfaces"][0]["accessConfigs"][0]["natIP"]
    return ip_address


# 4. Transfer a file to the VM (using Paramiko SSH/SCP)

def transfer_file_via_ssh(ip_address, ssh_username, ssh_key_path, source_path, dest_path):
    print(f"Transferring file to {ip_address}:{dest_path}")

    # Prepare SSH client
    key = paramiko.RSAKey.from_private_key_file(ssh_key_path)
    ssh_client = paramiko.SSHClient()
    ssh_client.set_missing_host_key_policy(paramiko.AutoAddPolicy())

    # Connect
    ssh_client.connect(hostname=ip_address, username=ssh_username, pkey=key)

    # Use SFTP to put the file
    sftp_client = ssh_client.open_sftp()
    sftp_client.put(source_path, dest_path)
    sftp_client.close()

    # Close SSH
    ssh_client.close()


# 5. Run commands on the VM (via SSH)

def run_command_via_ssh(ip_address, ssh_username, ssh_key_path, command):
    print(f"Running command on {ip_address}: {command}")

    key = paramiko.RSAKey.from_private_key_file(ssh_key_path)
    ssh_client = paramiko.SSHClient()
    ssh_client.set_missing_host_key_policy(paramiko.AutoAddPolicy())

    # Connect
    ssh_client.connect(hostname=ip_address, username=ssh_username, pkey=key)

    # Run command
    stdin, stdout, stderr = ssh_client.exec_command(command)
    output = stdout.read().decode()
    error = stderr.read().decode()

    print(f"Command output:\n{output}")
    if error:
        print(f"Command error:\n{error}")

    # Close SSH
    ssh_client.close()


# Main Workflow

if __name__ == "__main__":
    # 1. Create the instance
    operation = create_instance(PROJECT_ID, ZONE, INSTANCE_NAME)
    wait_for_operation(PROJECT_ID, ZONE, operation)

    # 2. Retrieve the external IP
    ip_address = get_instance_external_ip(PROJECT_ID, ZONE, INSTANCE_NAME)
    print(f"Instance external IP is {ip_address}")

    # (Optional) Wait a bit for the VM to complete its startup sequence
    # This delay helps ensure SSH is ready
    time.sleep(30)

    # 3. Transfer file to the VM
    transfer_file_via_ssh(
        ip_address, 
        SSH_USERNAME, 
        SSH_PRIVATE_KEY_PATH, 
        SOURCE_FILE_PATH, 
        DESTINATION_PATH
    )

    # 4. Run commands on the VM
    # Example: list files in home directory
    run_command_via_ssh(
        ip_address, 
        SSH_USERNAME, 
        SSH_PRIVATE_KEY_PATH,
        command="ls -l /home/your-ssh-user"
    )
    
    # Example: run a python script you just transferred
    # (Adjust for your environment, e.g. install python if needed)
    run_command_via_ssh(
        ip_address,
        SSH_USERNAME,
        SSH_PRIVATE_KEY_PATH,
        command=f"python3 {DESTINATION_PATH}"
    )

    # Done!
    print("All steps completed.")
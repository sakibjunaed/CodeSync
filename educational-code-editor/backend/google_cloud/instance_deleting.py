import os
import time
import paramiko
from googleapiclient import discovery
from google.oauth2 import service_account
from datetime import datetime


# Configuration Section
PROJECT_ID = "focused-elysium-442621-b2"
ZONE = "us-central1-f"


INSTANCE_NAME = "quick-launch-instance-2025-01-14-20-23-12"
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

credentials = service_account.Credentials.from_service_account_file(SERVICE_ACCOUNT_FILE)
compute_service = discovery.build('compute', 'v1', credentials=credentials)

def delete_instance(project_id, zone, instance_name):
    """
    Delete a Compute Engine instance.
    Returns the operation dict, which can be polled with wait_for_operation().
    """
    print(f"Deleting instance '{instance_name}' in zone '{zone}'...")
    operation = compute_service.instances().delete(
        project=project_id,
        zone=zone,
        instance=instance_name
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



if __name__ == "__main__":
    # Example usage:
    operation = delete_instance(PROJECT_ID, ZONE, INSTANCE_NAME)
    wait_for_operation(PROJECT_ID, ZONE, operation)
    print(f"Instance '{INSTANCE_NAME}' successfully deleted.")
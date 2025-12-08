#!/bin/bash

# Deployment Script for Event Registration System
# Usage: ./deploy.sh

set -e # Exit immediately if a command exits with a non-zero status

echo "========================================"
echo "Starting Deployment..."
echo "Date: $(date)"
echo "========================================"

# 1. Pull latest changes from Git
# 3. Rebuild and start services
echo "Step 1: Building and starting services..."
docker compose up -d --build

# 4. Prune unused images to save space
echo "Step 2: Cleaning up unused Docker images..."
docker image prune -f

# 5. Check status
echo "Step 3: Deployment complete. Checking status..."
docker compose ps

echo "========================================"
echo "Deployment Finished Successfully!"
echo "Frontend: http://localhost:5173"
echo "Backend:  http://localhost:5000"
echo "MailHog:  http://localhost:8025"
echo "========================================"

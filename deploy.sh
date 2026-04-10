#!/bin/bash
# Deploy VisaPrep.ai to Railway

echo "🚀 Deploying VisaPrep.ai to Railway..."

# Check if Railway CLI is installed
if ! command -v railway &> /dev/null; then
    echo "Installing Railway CLI..."
    npm install -g @railway/cli
fi

# Login to Railway
echo "Please login to Railway:"
railway login

# Initialize project
railway init --name visaprep

# Deploy
echo "Deploying..."
railway up

echo "✅ Done! Check railway domain for URL"

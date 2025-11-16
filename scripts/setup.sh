#!/bin/bash

set -e

echo "========================================="
echo "Tidlogg - Initial Setup"
echo "========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Docker is installed
echo "Checking Docker installation..."
if ! command -v docker &> /dev/null; then
    echo -e "${RED}Error: Docker is not installed${NC}"
    echo "Please install Docker CE from https://docs.docker.com/engine/install/"
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker compose &> /dev/null; then
    echo -e "${RED}Error: Docker Compose is not installed${NC}"
    echo "Please install Docker Compose from https://docs.docker.com/compose/install/"
    exit 1
fi

echo -e "${GREEN}✓ Docker and Docker Compose are installed${NC}"
echo ""

# Create secrets directory
echo "Creating secrets directory..."
mkdir -p secrets
chmod 700 secrets
echo -e "${GREEN}✓ Secrets directory created${NC}"
echo ""

# Generate JWT keys
echo "Generating JWT RS256 key pair..."
if [ ! -f secrets/jwt_private_key ]; then
    openssl genrsa -out secrets/jwt_private_key 2048
    openssl rsa -in secrets/jwt_private_key -pubout -out secrets/jwt_public_key
    chmod 600 secrets/jwt_private_key
    chmod 644 secrets/jwt_public_key
    echo -e "${GREEN}✓ JWT keys generated${NC}"
else
    echo -e "${YELLOW}! JWT keys already exist, skipping${NC}"
fi
echo ""

# Create placeholder files for optional wallet certificates
echo "Creating placeholder files for optional features..."
touch secrets/apple_pass_cert
touch secrets/google_wallet_key
chmod 600 secrets/apple_pass_cert secrets/google_wallet_key
echo -e "${GREEN}✓ Placeholder files created${NC}"
echo ""

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "Creating .env file from .env.example..."
    cp .env.example .env

    # Generate random password for PostgreSQL
    RANDOM_PASSWORD=$(openssl rand -base64 32 | tr -d "=+/" | cut -c1-32)

    # Update password in .env (macOS compatible)
    if [[ "$OSTYPE" == "darwin"* ]]; then
        sed -i '' "s/POSTGRES_PASSWORD=change_me_in_production/POSTGRES_PASSWORD=$RANDOM_PASSWORD/" .env
    else
        sed -i "s/POSTGRES_PASSWORD=change_me_in_production/POSTGRES_PASSWORD=$RANDOM_PASSWORD/" .env
    fi

    echo -e "${GREEN}✓ .env file created with random database password${NC}"
else
    echo -e "${YELLOW}! .env file already exists, skipping${NC}"
fi
echo ""

# Create necessary directories
echo "Creating application directories..."
mkdir -p api/src
mkdir -p web/src
mkdir -p docs
mkdir -p backups
echo -e "${GREEN}✓ Directories created${NC}"
echo ""

echo "========================================="
echo -e "${GREEN}Setup Complete!${NC}"
echo "========================================="
echo ""
echo "Next steps:"
echo "1. Review and customize .env file if needed"
echo "2. Build and start services:"
echo "   $ docker compose build"
echo "   $ docker compose up -d"
echo ""
echo "3. Access the application:"
echo "   - Web UI: http://localhost"
echo "   - API: http://localhost/api"
echo "   - API Docs: http://localhost/api/docs"
echo "   - Mailhog (dev): http://localhost:8025"
echo ""
echo "4. View logs:"
echo "   $ docker compose logs -f"
echo ""
echo "For more information, see README.md"
echo ""

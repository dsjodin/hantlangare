#!/bin/bash

set -e

echo "========================================="
echo "Tidlogg - Key Generation"
echo "========================================="
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Create secrets directory if it doesn't exist
mkdir -p secrets
chmod 700 secrets

# Generate JWT RS256 keys
echo "Generating JWT RS256 key pair..."
if [ -f secrets/jwt_private_key ]; then
    echo -e "${YELLOW}Warning: JWT keys already exist!${NC}"
    echo "Do you want to regenerate them? This will invalidate all existing tokens!"
    read -p "Continue? (y/N) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Skipping JWT key generation."
        exit 0
    fi
fi

openssl genrsa -out secrets/jwt_private_key 2048
openssl rsa -in secrets/jwt_private_key -pubout -out secrets/jwt_public_key
chmod 600 secrets/jwt_private_key
chmod 644 secrets/jwt_public_key

echo -e "${GREEN}✓ JWT keys generated successfully${NC}"
echo ""
echo "Private key: secrets/jwt_private_key"
echo "Public key:  secrets/jwt_public_key"
echo ""

# Create placeholder files for wallet certificates
if [ ! -f secrets/apple_pass_cert ]; then
    touch secrets/apple_pass_cert
    chmod 600 secrets/apple_pass_cert
    echo -e "${GREEN}✓ Created placeholder for Apple Pass certificate${NC}"
fi

if [ ! -f secrets/google_wallet_key ]; then
    touch secrets/google_wallet_key
    chmod 600 secrets/google_wallet_key
    echo -e "${GREEN}✓ Created placeholder for Google Wallet key${NC}"
fi

echo ""
echo "========================================="
echo "Key Generation Complete!"
echo "========================================="

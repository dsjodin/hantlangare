#!/bin/sh
set -e

echo "==================================="
echo "Tidlogg API - Starting up..."
echo "==================================="

# JWT key paths
PRIVATE_KEY="/app/keys/jwt_private_key"
PUBLIC_KEY="/app/keys/jwt_public_key"

# Check if JWT keys exist, if not generate them
if [ ! -f "$PRIVATE_KEY" ] || [ ! -f "$PUBLIC_KEY" ]; then
    echo "JWT keys not found. Generating new RS256 key pair..."

    # Generate private key
    openssl genrsa -out "$PRIVATE_KEY" 2048

    # Generate public key from private key
    openssl rsa -in "$PRIVATE_KEY" -pubout -out "$PUBLIC_KEY"

    # Set permissions
    chmod 600 "$PRIVATE_KEY"
    chmod 644 "$PUBLIC_KEY"

    echo "✓ JWT keys generated successfully"
else
    echo "✓ JWT keys found"
fi

# Export key paths for the application
export JWT_PRIVATE_KEY_PATH="$PRIVATE_KEY"
export JWT_PUBLIC_KEY_PATH="$PUBLIC_KEY"

echo "==================================="
echo "Starting NestJS application..."
echo "==================================="

# Execute the main command
exec "$@"

#!/bin/bash

set -e

# Configuration from environment variables
BACKUP_DIR="/backups"
DB_HOST=${POSTGRES_HOST:-db}
DB_PORT=${POSTGRES_PORT:-5432}
DB_NAME=${POSTGRES_DB:-tidlogg_db}
DB_USER=${POSTGRES_USER:-tidlogg_user}

# Logging function
log() {
    echo "[$(date +'%Y-%m-%d %H:%M:%S')] $1"
}

# Check if backup file is provided
if [ -z "$1" ]; then
    echo "Usage: $0 <backup_file>"
    echo ""
    echo "Available backups:"
    ls -lh "$BACKUP_DIR"/tidlogg_backup_*.sql.gz 2>/dev/null || echo "No backups found"
    exit 1
fi

BACKUP_FILE="$1"

# Check if backup file exists
if [ ! -f "$BACKUP_FILE" ]; then
    # Try with backup directory prefix
    BACKUP_FILE="$BACKUP_DIR/$1"
    if [ ! -f "$BACKUP_FILE" ]; then
        log "ERROR: Backup file not found: $1"
        exit 1
    fi
fi

log "Starting database restore from: $BACKUP_FILE"

# Warning
echo "WARNING: This will delete all existing data in the database!"
echo "Database: $DB_NAME on $DB_HOST"
echo "Press Ctrl+C to cancel, or Enter to continue..."
read

# Restore database
log "Restoring database..."
gunzip -c "$BACKUP_FILE" | PGPASSWORD=$POSTGRES_PASSWORD psql \
    -h "$DB_HOST" \
    -p "$DB_PORT" \
    -U "$DB_USER" \
    -d "$DB_NAME"

# Check if restore was successful
if [ $? -eq 0 ]; then
    log "Database restored successfully!"
else
    log "ERROR: Restore failed!"
    exit 1
fi

log "Restore process completed."

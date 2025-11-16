# Tidlogg - Production Deployment Guide

This guide covers deploying Tidlogg to a production environment with Docker CE on a remote host.

## Prerequisites

- Remote server with Docker CE installed (Ubuntu 22.04+ recommended)
- 2GB RAM minimum, 4GB recommended
- 20GB disk space
- SSH access to the server
- Domain name (optional, for automatic TLS)

## Step 1: Server Preparation

### Install Docker CE

```bash
# Update system
sudo apt update
sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Add current user to docker group
sudo usermod -aG docker $USER
newgrp docker

# Install Docker Compose V2
sudo apt install docker-compose-plugin -y

# Verify installation
docker --version
docker compose version
```

### Configure Firewall

```bash
# Allow HTTP, HTTPS, and SSH
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

## Step 2: Deploy Application

### Clone Repository

```bash
cd /opt
sudo git clone <your-repository-url> tidlogg
sudo chown -R $USER:$USER tidlogg
cd tidlogg
```

### Configure Environment

```bash
# Copy example environment file
cp .env.example .env

# Generate secure password
SECURE_PASSWORD=$(openssl rand -base64 32 | tr -d "=+/" | cut -c1-32)
echo "Generated password: $SECURE_PASSWORD"

# Edit .env file
nano .env
```

### Essential .env Changes for Production

```env
# Application
NODE_ENV=production
APP_URL=https://tidlogg.yourdomain.com

# Database - USE STRONG PASSWORD!
POSTGRES_PASSWORD=<your-secure-password-here>

# Email - Configure your SMTP
SMTP_HOST=smtp.yourdomain.com
SMTP_PORT=587
SMTP_SECURE=true
SMTP_USER=noreply@yourdomain.com
SMTP_PASS=<your-smtp-password>
SMTP_FROM=noreply@yourdomain.com

# Security
MAX_FAILED_AUTH_ATTEMPTS=3
AUTH_LOCKOUT_DURATION_MINUTES=15
SESSION_DURATION_DAYS=7

# CORS - Add your domain
CORS_ORIGIN=https://tidlogg.yourdomain.com

# Domain for Caddy TLS
DOMAIN=tidlogg.yourdomain.com
```

### Configure Caddy for Production TLS

Edit `proxy/Caddyfile`:

```caddyfile
{
    email admin@yourdomain.com  # For Let's Encrypt notifications
}

tidlogg.yourdomain.com {
    # API backend
    handle /api/* {
        reverse_proxy api:3001
    }

    # Next.js frontend
    handle {
        reverse_proxy web:3000
    }

    # Security headers
    header {
        Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
        X-Frame-Options "SAMEORIGIN"
        X-Content-Type-Options "nosniff"
        X-XSS-Protection "1; mode=block"
        Referrer-Policy "strict-origin-when-cross-origin"
    }

    # Access logs
    log {
        output file /var/log/caddy/access.log
        format json
    }
}
```

## Step 3: Start Services

### Build and Start

```bash
# Build images (first time)
docker compose build

# Start all services
docker compose --profile production up -d

# View logs
docker compose logs -f
```

### Verify Deployment

```bash
# Check all containers are running
docker compose ps

# Should show:
# tidlogg-proxy     Up
# tidlogg-web       Up (healthy)
# tidlogg-api       Up (healthy)
# tidlogg-db        Up (healthy)
# tidlogg-redis     Up (healthy)
# tidlogg-backup    Up

# Check API health
curl http://localhost/api/healthz
# Should return: {"status":"ok"}

# Check logs for errors
docker compose logs api | grep -i error
docker compose logs web | grep -i error
```

## Step 4: DNS Configuration

Point your domain to your server's IP address:

```
A Record: tidlogg.yourdomain.com → <your-server-ip>
```

Caddy will automatically obtain Let's Encrypt TLS certificates once DNS is configured.

## Step 5: Initial Data

The system automatically seeds test data on first startup. To access the admin panel:

1. Visit https://tidlogg.yourdomain.com
2. Click "Admin" or go to `/admin`
3. Use magic link authentication with: `admin@tidlogg.local`
4. Check mailhog if in dev mode, or your email in production

**IMPORTANT:** Change default admin email after first login!

## Step 6: Monitoring & Maintenance

### View Logs

```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f api
docker compose logs -f web
docker compose logs -f db

# Last 100 lines
docker compose logs --tail=100
```

### Database Backups

Backups run automatically daily at 2 AM (configured via BACKUP_SCHEDULE).

View backups:

```bash
docker compose exec backup ls -lh /backups
```

Manual backup:

```bash
docker compose exec db pg_dump -U tidlogg_user tidlogg_db | gzip > backup_$(date +%Y%m%d).sql.gz
```

Restore from backup:

```bash
gunzip -c backup_20240101.sql.gz | docker compose exec -T db psql -U tidlogg_user tidlogg_db
```

### Update Application

```bash
cd /opt/tidlogg

# Pull latest code
git pull

# Rebuild and restart
docker compose build
docker compose up -d

# Verify
docker compose ps
docker compose logs -f
```

### Restart Services

```bash
# Restart all
docker compose restart

# Restart specific service
docker compose restart api
docker compose restart web
```

### Stop Services

```bash
# Stop without removing data
docker compose down

# Stop and remove all data
docker compose down -v
```

## Step 7: Security Hardening

### SSH Security

```bash
# Disable root login
sudo nano /etc/ssh/sshd_config
# Set: PermitRootLogin no
# Set: PasswordAuthentication no (use SSH keys only)

sudo systemctl restart sshd
```

### Docker Security

```bash
# Run Docker rootless (optional but recommended)
dockerd-rootless-setuptool.sh install

# Limit container resources
# Edit docker-compose.yml to add resource limits
```

### Database Security

- Use strong password (32+ characters)
- Database is not exposed to internet (internal network only)
- Regular automated backups

### Application Security

- Change default admin email
- Configure strong session duration
- Enable rate limiting
- Review audit logs regularly

### Monitor Failed Login Attempts

```bash
docker compose exec db psql -U tidlogg_user tidlogg_db -c \
  "SELECT * FROM audit_logs WHERE action LIKE '%failed%' ORDER BY timestamp DESC LIMIT 20;"
```

## Step 8: Performance Optimization

### Enable Redis Persistence

Already configured by default (AOF mode).

### Database Optimization

```bash
# Analyze database
docker compose exec db psql -U tidlogg_user tidlogg_db -c "ANALYZE;"

# Vacuum database (reclaim space)
docker compose exec db psql -U tidlogg_user tidlogg_db -c "VACUUM ANALYZE;"
```

### Monitor Resource Usage

```bash
# CPU and Memory usage
docker stats

# Disk usage
docker system df
```

## Troubleshooting

### Services Won't Start

```bash
# Check Docker daemon
sudo systemctl status docker

# Check container logs
docker compose logs

# Check port conflicts
sudo netstat -tulpn | grep -E ':(80|443|3000|3001|5432|6379)'
```

### Database Connection Errors

```bash
# Check database status
docker compose ps db
docker compose logs db

# Test database connection
docker compose exec db psql -U tidlogg_user tidlogg_db -c "SELECT version();"
```

### TLS Certificate Issues

```bash
# Check Caddy logs
docker compose logs proxy

# Force certificate renewal
docker compose exec proxy caddy reload

# Check certificate status
docker compose exec proxy caddy list-certificates
```

### Out of Disk Space

```bash
# Check disk usage
df -h

# Clean Docker resources
docker system prune -a --volumes

# Clean old images
docker image prune -a
```

### High Memory Usage

```bash
# Check which service is using memory
docker stats --no-stream

# Add memory limits to docker-compose.yml
services:
  api:
    deploy:
      resources:
        limits:
          memory: 512M
```

## Monitoring Setup (Optional)

### Prometheus + Grafana

Create `docker-compose.monitoring.yml`:

```yaml
version: '3.8'
services:
  prometheus:
    image: prom/prometheus
    volumes:
      - ./monitoring/prometheus.yml:/etc/prometheus/prometheus.yml
      - prometheus_data:/prometheus
    networks:
      - tidlogg-network

  grafana:
    image: grafana/grafana
    ports:
      - "3001:3000"
    volumes:
      - grafana_data:/var/lib/grafana
    networks:
      - tidlogg-network

volumes:
  prometheus_data:
  grafana_data:
```

### Log Aggregation

Use Docker's built-in logging driver or set up ELK stack.

## Scaling (Optional)

### Horizontal Scaling

Scale the API service:

```bash
docker compose up -d --scale api=3
```

Configure load balancing in Caddyfile:

```caddyfile
reverse_proxy api:3001 api:3001 api:3001 {
    lb_policy round_robin
}
```

### Database Replication

For high availability, set up PostgreSQL streaming replication.

## Backup Strategy

### Automated Backups

- Daily database backups (2 AM)
- 14-day retention
- Stored in `backup_data` volume

### Offsite Backups

```bash
# Sync backups to S3 (requires aws-cli)
docker compose exec backup sh -c "aws s3 sync /backups s3://your-bucket/tidlogg-backups/"

# Or rsync to another server
rsync -avz --delete backup_data/ user@backup-server:/backups/tidlogg/
```

### Full System Backup

```bash
# Backup entire Docker volumes
docker run --rm \
  -v tidlogg_postgres_data:/data \
  -v $(pwd)/backup:/backup \
  alpine tar czf /backup/postgres_data.tar.gz -C /data .
```

## Support & Maintenance

### Regular Maintenance Tasks

**Daily:**
- Check service health
- Review logs for errors

**Weekly:**
- Review audit logs
- Check disk space
- Verify backups

**Monthly:**
- Update Docker images
- Security patches
- Database optimization

### Getting Help

- Check logs: `docker compose logs -f`
- API Documentation: https://tidlogg.yourdomain.com/api/docs
- GitHub Issues: [Your repository issues page]

---

## Quick Reference

```bash
# Start
docker compose --profile production up -d

# Stop
docker compose down

# Logs
docker compose logs -f

# Update
git pull && docker compose build && docker compose up -d

# Backup
docker compose exec db pg_dump -U tidlogg_user tidlogg_db | gzip > backup.sql.gz

# Restore
gunzip -c backup.sql.gz | docker compose exec -T db psql -U tidlogg_user tidlogg_db

# Check status
docker compose ps
curl http://localhost/api/healthz
```

---

**Production deployment complete! 🎉**

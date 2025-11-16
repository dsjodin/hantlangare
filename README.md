# Tidlogg - Digital Time Logging System

A complete, production-ready digital time logging system for construction and trades workers. Workers log hours at job sites via NFC/QR code scanning, without requiring apps, passwords, or manual administration.

## Features

- **Quick Time Logging**: Log work hours in < 30 seconds via NFC/QR scan
- **Configurable Authentication**: Multiple auth methods (cookie session, quick select, magic link, wallet pass)
- **Multi-Company Support**: Multiple contractors can work on the same job site
- **Offline Support**: Progressive Web App (PWA) with offline capabilities
- **Reports & Export**: Comprehensive reporting with CSV, Excel, and PDF exports
- **Self-Hosted**: Complete control with no external dependencies
- **Zero Configuration**: Fully automated setup with Docker Compose

## Quick Start

### Prerequisites

- Docker CE (20.10+)
- Docker Compose V2
- 2GB RAM minimum
- 10GB disk space

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd hantlangare
   ```

2. **Create environment file**
   ```bash
   cp .env.example .env
   ```

3. **Customize .env file** (recommended)
   ```bash
   # Generate a secure password
   SECURE_PASSWORD=$(openssl rand -base64 32 | tr -d "=+/" | cut -c1-32)

   # Update .env with your settings
   # At minimum, change POSTGRES_PASSWORD
   ```

4. **Start the system**
   ```bash
   docker compose up -d
   ```

That's it! The system will:
- ✅ Auto-generate JWT keys on first startup
- ✅ Auto-run database migrations
- ✅ Auto-seed initial test data
- ✅ Be ready to use in ~60 seconds

### Access the System

- **Web Interface**: http://localhost
- **API Documentation**: http://localhost/api/docs
- **Email Testing (dev)**: http://localhost:8025

## Default Test Data

After first startup:

**Test Companies:**
- Bygg & Co AB
- Elektriker Svensson AB
- VVS Johans

**Test Sites & QR Codes:**
- Projekt Storgatan 15 → `http://localhost/s/SITE001`
- Villa Gröna Lunden → `http://localhost/s/SITE002`
- Kontor City → `http://localhost/s/SITE003`

**Test Admin Login:**
- Email: admin@tidlogg.local
- Use magic link authentication

## How It Works

### For Workers

1. **Scan QR/NFC** → Opens site URL (`/s/SITECODE`)
2. **Authenticate** → Cookie, name select, or magic link
3. **Log Time** → Enter hours, breaks, comments
4. **Done** → Confirmation shown

### For Site Managers

1. **Review Entries** → See all logged hours
2. **Approve/Reject** → Verify accuracy
3. **Export Reports** → CSV, Excel, or PDF

### For Administrators

1. **Manage Sites** → Create sites, generate QR codes
2. **Manage Users** → Add workers, assign to sites
3. **Configure Auth** → Set security policies
4. **View Analytics** → Track usage and hours

## Architecture

```
Internet → Caddy → Next.js PWA → NestJS API → PostgreSQL
                                     ↓
                                   Redis
```

**Services:**
- `proxy` - Caddy reverse proxy with automatic TLS
- `web` - Next.js 14 PWA frontend
- `api` - NestJS REST API backend
- `db` - PostgreSQL 15 database
- `redis` - Redis 7 cache/queue
- `mailhog` - Email testing (dev only)

## Configuration

### Authentication Methods

Four configurable auth methods (global or per-site):

1. **Cookie/Session** - Auto re-login (fastest)
2. **Quick Select** - Pick name + optional PIN
3. **Magic Link** - Email/SMS link
4. **Wallet Pass** - Apple/Google Wallet (optional)

Configure at: **Admin Panel → Auth Settings**

### Environment Variables

Key `.env` settings:

```env
# Application
NODE_ENV=development
APP_URL=http://localhost

# Database (change password!)
POSTGRES_PASSWORD=your_secure_password_here

# Email (configure SMTP for production)
SMTP_HOST=mailhog
SMTP_PORT=1025
SMTP_FROM=noreply@tidlogg.local

# JWT (auto-generated)
JWT_EXPIRES_IN=7d
```

## Docker Commands

```bash
# Start
docker compose up -d

# Logs
docker compose logs -f
docker compose logs -f api

# Stop
docker compose down

# Stop + delete data
docker compose down -v

# Rebuild
docker compose build
docker compose up -d
```

## API Documentation

Interactive API docs: http://localhost/api/docs

Key endpoints:

```
GET  /api/healthz
POST /api/auth/magic-link
POST /api/auth/verify-worker
GET  /api/sites/code/:code
POST /api/entries
GET  /api/reports/export?format=csv
```

## Database Backup

### Automatic Backups (Production)

```bash
# Enable backup service
docker compose --profile production up -d
```

### Manual Backup

```bash
# Backup
docker compose exec db pg_dump -U tidlogg_user tidlogg_db | gzip > backup.sql.gz

# Restore
gunzip -c backup.sql.gz | docker compose exec -T db psql -U tidlogg_user tidlogg_db
```

## Security

- **JWT RS256** - Auto-generated asymmetric keys
- **HTTP-only cookies** - XSS protection
- **Rate limiting** - Brute force protection
- **RBAC** - Role-based access control
- **Audit logging** - All actions logged
- **Input validation** - Class-validator
- **SQL injection protection** - TypeORM parameterized queries

## Production Deployment

1. **Update .env**
   ```env
   NODE_ENV=production
   APP_URL=https://tidlogg.yourdomain.com
   POSTGRES_PASSWORD=<strong-password>
   ```

2. **Configure SMTP**
   ```env
   SMTP_HOST=smtp.yourdomain.com
   SMTP_PORT=587
   SMTP_SECURE=true
   SMTP_USER=your_user
   SMTP_PASS=your_password
   ```

3. **Update Caddyfile** - Set your domain for automatic TLS

4. **Deploy**
   ```bash
   docker compose --profile production up -d
   ```

## Troubleshooting

### Services won't start
```bash
docker compose ps
docker compose logs
```

### Database issues
```bash
docker compose logs db
docker compose restart db
```

### API health check fails
```bash
docker compose logs api
docker compose exec api wget http://localhost:3001/api/healthz
```

### Reset everything
```bash
docker compose down -v
docker compose up -d
```

## Development

### Local Development

```bash
# API
cd api
npm install
npm run start:dev

# Web
cd web
npm install
npm run dev
```

### Project Structure

```
hantlangare/
├── api/           # NestJS backend
├── web/           # Next.js frontend
├── proxy/         # Caddy config
├── scripts/       # Utility scripts (optional)
├── docker-compose.yml
├── .env.example
└── README.md
```

## Support

- **Issues**: GitHub Issues
- **Docs**: See `/docs` directory
- **API Docs**: http://localhost/api/docs

## License

MIT License

---

**Built for the construction industry 🏗️**

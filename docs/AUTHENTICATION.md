# Tidlogg - Authentication Configuration Guide

This guide explains the configurable authentication system and how to customize it for your needs.

## Overview

Tidlogg supports **four authentication methods** that can be enabled/disabled globally or per job site:

1. **Cookie/Session** - Automatic re-authentication (Priority 1)
2. **Quick Select** - Pick name from list + optional PIN (Priority 2)
3. **Magic Link** - Email/SMS link authentication (Priority 3)
4. **Wallet Pass** - Apple/Google Wallet (Priority 4, Optional)

## Authentication Flow

When a worker scans an NFC tag or QR code (`/s/SITECODE`), the system:

1. Loads the job site details
2. Fetches authentication settings for that site (or global defaults)
3. Checks each auth method in priority order:
   - **Cookie exists?** → Auto-login (fastest!)
   - **Quick Select enabled?** → Show worker list
   - **Magic Link enabled?** → Show email/phone input
   - **No methods available?** → Error

```
Scan QR → Check Cookie → Quick Select → Magic Link → Authenticated!
```

## Configuration Levels

### Global Settings

Default settings for all sites. Configure at: **Admin Panel → Auth Settings**

```json
{
  "auth_methods": {
    "cookie_session": {
      "enabled": true,
      "priority": 1
    },
    "quick_select": {
      "enabled": true,
      "priority": 2,
      "require_pin": true,
      "pin_length": 4,
      "pin_type": "phone_last_digits"
    },
    "magic_link": {
      "enabled": true,
      "priority": 3,
      "methods": ["email", "sms"],
      "link_expiry_minutes": 15
    },
    "wallet_pass": {
      "enabled": false,
      "priority": 4
    }
  },
  "security": {
    "session_duration_days": 7,
    "max_failed_attempts": 3,
    "lockout_duration_minutes": 15,
    "require_pin_verification": true,
    "allow_remember_me": true,
    "log_all_attempts": true
  }
}
```

### Per-Site Settings

Override global settings for specific sites. Configure at: **Admin Panel → Sites → [Site] → Auth Settings**

Example: High-security hospital site

```json
{
  "auth_methods": {
    "cookie_session": {
      "enabled": true
    },
    "quick_select": {
      "enabled": true,
      "require_pin": true,  // Always require PIN
      "pin_length": 6        // Longer PIN
    },
    "magic_link": {
      "enabled": false        // Disable magic link
    }
  },
  "security": {
    "session_duration_days": 1,  // Shorter session
    "max_failed_attempts": 2     // Fewer attempts
  }
}
```

Example: Low-security office move

```json
{
  "auth_methods": {
    "quick_select": {
      "enabled": true,
      "require_pin": false  // No PIN needed
    }
  },
  "security": {
    "session_duration_days": 30  // Longer session
  }
}
```

## Authentication Methods

### 1. Cookie/Session (Automatic)

**How it works:**
- After first successful login, JWT token stored in HTTP-only cookie
- On subsequent visits, automatically authenticated
- No user interaction needed

**Configuration:**

```json
{
  "cookie_session": {
    "enabled": true,
    "priority": 1
  }
}
```

**Security Settings:**

```json
{
  "session_duration_days": 7,     // Cookie expires after 7 days
  "allow_remember_me": true        // Allow "Remember me" option
}
```

**Pros:**
- Fastest method (0 clicks for returning users)
- Best user experience
- Secure with HTTP-only cookies

**Cons:**
- Less secure on shared devices
- Users must login once first

**Best For:**
- Regular workers at same site
- Personal mobile devices
- Long-term projects

---

### 2. Quick Select (Worker List)

**How it works:**
- Display list of all workers assigned to the site
- Worker selects their name
- Optional PIN verification (last N digits of phone number)
- Cookie saved for future visits

**Configuration:**

```json
{
  "quick_select": {
    "enabled": true,
    "priority": 2,
    "require_pin": true,
    "pin_length": 4,
    "pin_type": "phone_last_digits"
  }
}
```

**PIN Types:**
- `phone_last_digits` - Last N digits of phone number (default)
- `custom` - User-defined PIN (future enhancement)

**Security Settings:**

```json
{
  "max_failed_attempts": 3,           // Lock after 3 wrong PINs
  "lockout_duration_minutes": 15,     // Lock for 15 minutes
  "require_pin_verification": true     // Global PIN requirement
}
```

**Pros:**
- Very fast (2-3 clicks + PIN)
- No need to remember email/username
- Works offline (after initial load)

**Cons:**
- Shows list of all workers (privacy concern)
- PIN is predictable (phone-based)

**Best For:**
- Small teams (< 50 workers)
- Regular job sites
- Workers who don't use email

---

### 3. Magic Link (Email/SMS)

**How it works:**
- Worker enters email or phone number
- System sends unique link (valid 15 minutes)
- Worker clicks link → authenticated
- Cookie saved for future visits

**Configuration:**

```json
{
  "magic_link": {
    "enabled": true,
    "priority": 3,
    "methods": ["email", "sms"],
    "link_expiry_minutes": 15
  }
}
```

**Email Setup (Required):**

In `.env`:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=true
SMTP_USER=noreply@yourdomain.com
SMTP_PASS=your_app_password
SMTP_FROM=Tidlogg <noreply@yourdomain.com>
```

**SMS Setup (Optional):**

Requires SMS provider configuration (Twilio, etc.):

```env
SMS_PROVIDER=twilio
SMS_API_KEY=your_twilio_api_key
SMS_FROM_NUMBER=+1234567890
```

**Pros:**
- No passwords to remember
- Secure (unique, time-limited links)
- Works for new users

**Cons:**
- Requires email/SMS access
- Slower (wait for email/SMS)
- Requires internet connection

**Best For:**
- Office workers
- One-time contractors
- Sites with many different workers
- Maximum security

---

### 4. Wallet Pass (Optional)

**How it works:**
- Each worker gets Apple Wallet or Google Wallet pass
- Pass contains unique, revocable token
- Scan pass → instant authentication

**Requirements:**
- Apple Developer Account ($99/year) + certificates
- Google Cloud account + Wallet API setup

**Configuration:**

```json
{
  "wallet_pass": {
    "enabled": false,  // Disabled by default
    "priority": 4
  }
}
```

**Setup:**

See [WALLET_SETUP.md](./WALLET_SETUP.md) for detailed instructions.

**Pros:**
- Premium experience
- Very fast
- Works offline
- Revocable

**Cons:**
- Expensive setup ($99/year minimum)
- Complex configuration
- Not all workers have compatible phones

**Best For:**
- Large organizations
- High-security sites
- Premium branding

---

## Configuration Scenarios

### Scenario 1: Construction Site (Recommended Default)

**Requirements:**
- Fast login for regular workers
- Some security (PIN)
- Works on cheap phones

**Configuration:**

```json
{
  "auth_methods": {
    "cookie_session": { "enabled": true },
    "quick_select": {
      "enabled": true,
      "require_pin": true,
      "pin_length": 4
    },
    "magic_link": { "enabled": true }
  },
  "security": {
    "session_duration_days": 7,
    "max_failed_attempts": 3
  }
}
```

**Flow:**
1. First time: Select name → Enter PIN → Login (cookie saved)
2. Next times: Automatic (cookie)

---

### Scenario 2: High-Security Hospital

**Requirements:**
- Maximum security
- Short session duration
- Always verify identity

**Configuration:**

```json
{
  "auth_methods": {
    "cookie_session": { "enabled": true },
    "quick_select": {
      "enabled": true,
      "require_pin": true,
      "pin_length": 6
    },
    "magic_link": { "enabled": false }  // Email too slow for workers
  },
  "security": {
    "session_duration_days": 1,  // Expire daily
    "max_failed_attempts": 2,
    "lockout_duration_minutes": 30
  }
}
```

---

### Scenario 3: Office Move (Low Security)

**Requirements:**
- Super fast
- No security needed
- One-day event

**Configuration:**

```json
{
  "auth_methods": {
    "quick_select": {
      "enabled": true,
      "require_pin": false  // No PIN
    }
  },
  "security": {
    "session_duration_days": 1
  }
}
```

**Flow:**
1. Click name → Login immediately

---

### Scenario 4: Large Organization (Corporate)

**Requirements:**
- Professional
- Email-based
- Audit trail

**Configuration:**

```json
{
  "auth_methods": {
    "cookie_session": { "enabled": true },
    "magic_link": {
      "enabled": true,
      "methods": ["email"],
      "link_expiry_minutes": 10
    }
  },
  "security": {
    "session_duration_days": 30,
    "log_all_attempts": true
  }
}
```

---

## Admin Interface

### View Global Settings

```
GET /api/auth-settings/global
```

Response:

```json
{
  "id": "uuid",
  "key": "default_auth_methods",
  "value": { ... },
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

### Update Global Settings

```
PUT /api/auth-settings/global
```

Body:

```json
{
  "auth_methods": { ... },
  "security": { ... }
}
```

### View Site-Specific Settings

```
GET /api/auth-settings/site/:siteId
```

Returns site settings, or global defaults if not configured.

### Update Site Settings

```
PUT /api/auth-settings/site/:siteId
```

Body:

```json
{
  "auth_methods": {
    "quick_select": {
      "require_pin": false
    }
  }
}
```

### Reset Site to Global Defaults

```
DELETE /api/auth-settings/site/:siteId
```

---

## Security Best Practices

### PIN Configuration

**DO:**
- Use 4-6 digit PINs
- Lock after 3-5 failed attempts
- Use lockout duration of 10-30 minutes
- Log all failed attempts

**DON'T:**
- Use less than 4 digits
- Allow unlimited attempts
- Use sequential numbers (1234) - validate in backend

### Session Duration

**Short duration (1-7 days):** High-security sites
**Medium duration (7-30 days):** Normal sites
**Long duration (30-90 days):** Low-security or office environments

### Cookie Security

All cookies are:
- HTTP-only (XSS protection)
- Secure (HTTPS only in production)
- SameSite=Strict (CSRF protection)

### Audit Logging

Enable comprehensive logging:

```json
{
  "security": {
    "log_all_attempts": true
  }
}
```

This logs:
- All authentication attempts (success/failure)
- IP addresses
- User agents
- Timestamps

View audit logs:

```sql
SELECT * FROM audit_logs
WHERE action LIKE '%auth%'
ORDER BY timestamp DESC
LIMIT 100;
```

---

## Troubleshooting

### Workers Can't Login

1. Check which auth methods are enabled
2. Verify worker is assigned to the site
3. Check if worker is active
4. Review audit logs for failed attempts
5. Check if worker is locked out

### Magic Link Not Received

1. Check SMTP configuration in `.env`
2. View Mailhog in development: http://localhost:8025
3. Check spam folder
4. Verify email address is correct
5. Check API logs for email sending errors

### PIN Not Working

1. Verify PIN is last N digits of phone number
2. Check if worker is locked out (too many attempts)
3. Verify `pin_length` matches expectation
4. Check audit logs for failed PIN attempts

### Cookie Not Persisting

1. Verify browser accepts cookies
2. Check cookie expiration settings
3. Ensure HTTPS in production (secure cookies)
4. Verify domain matches

---

## API Reference

### Check Enabled Methods for Site

```
GET /api/auth-settings/site/:siteId/enabled
```

Response:

```json
{
  "cookie_session": true,
  "quick_select": true,
  "magic_link": true,
  "wallet_pass": false,
  "settings": { ... }
}
```

### Verify Specific Method

```
GET /api/auth-settings/site/:siteId/check/:method
```

Example:

```
GET /api/auth-settings/site/abc123/check/quick_select
```

Response:

```json
{
  "enabled": true,
  "require_pin": true,
  "pin_length": 4
}
```

---

## Migration Guide

### From Passwords to Magic Links

1. Disable password authentication
2. Enable magic link
3. Notify all users of change
4. Provide support during transition

### From No PIN to Required PIN

1. Update user phone numbers in database
2. Enable PIN requirement in settings
3. Notify workers of new requirement
4. Provide clear instructions

---

**Your authentication system is now configured! 🔐**

For more help, see:
- [API Documentation](./API.md)
- [Deployment Guide](./DEPLOYMENT.md)
- Admin Panel: https://your domain.com/admin/auth-settings

# Hostinger VPS Deployment Guide — LSL Logistics Network

This runbook covers deploying the LSL Logistics Network full-stack application (**Node.js 22 + Express 5 + React/Vite + MongoDB Atlas**) to a Hostinger Ubuntu VPS behind **Nginx (HTTPS)** and **PM2**.

---

## 1. Server Prerequisites

- **OS:** Ubuntu 22.04 LTS or 24.04 LTS on Hostinger VPS
- **Node.js:** `>= 22.12.0` (Node.js 22 LTS required for native TypeScript execution via `node server.ts`)
- **Process Manager:** PM2 (`npm install -g pm2`)
- **Reverse Proxy & TLS:** Nginx + Certbot (`python3-certbot-nginx`)
- **Database:** MongoDB Atlas cluster

### Install Node.js 22 LTS, PM2, Nginx, and Certbot

```bash
sudo apt update && sudo apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs nginx certbot python3-certbot-nginx git ufw
sudo npm install -g pm2

# Verify Node.js >= 22.12.0
node -v
```

---

## 2. Firewall & MongoDB Atlas Network Security

### Configure UFW Firewall (Never expose port 3000 publicly)

```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
sudo ufw status
```

### Lock Down MongoDB Atlas Network Access

1. Find your VPS static IPv4 address:
   ```bash
   curl -4 ifconfig.me
   ```
2. In **MongoDB Atlas → Security → Network Access**:
   - Add your VPS static IPv4 address (`<VPS_IPV4>/32`).
   - Remove temporary `0.0.0.0/0` rules once you are no longer running ephemeral cloud previews against this production cluster.

---

## 3. Application Setup & Build

```bash
sudo mkdir -p /var/www/lsl-logistics
sudo chown -R $USER:$USER /var/www/lsl-logistics
cd /var/www/lsl-logistics

# Clone your repository
git clone <YOUR_GIT_REPO_URL> .

# Install dependencies (including build tools for Vite)
npm ci

# Create logs directory for PM2
mkdir -p logs
```

---

## 4. Configure Production Environment (`.env`)

Copy `.env.production.example` to `.env` and lock down file permissions immediately:

```bash
cp .env.production.example .env
chmod 600 .env
```

Generate a cryptographically strong `SESSION_SECRET` (at least 32 characters; 96 hex characters recommended):

```bash
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Edit `.env` (`nano .env`) and set your real production values:
- `NODE_ENV=production`
- `HOST=127.0.0.1`
- `PORT=3000`
- `TRUST_PROXY=1`
- `SITE_URL=https://lsllogistics.in`
- `MONGODB_URI=<your MongoDB Atlas SRV string>`
- `MONGODB_DB_NAME=lsl_logistics`
- `SESSION_SECRET=<96-char hex secret generated above>`
- `SESSION_TTL_HOURS=8`
- `ADMIN_EMAIL=<initial production super admin email>`
- `ADMIN_PASSWORD=<strong initial super admin password>`
- `ADMIN_NAME=LSL Operations Admin`
- `SEED_DEMO_DATA=false` (recommended for clean production; never deletes existing data)

> **Security Note:** Never commit `.env` to Git. Production startup will intentionally fail fast if `SESSION_SECRET` is missing or shorter than 32 characters, or if `frontend/dist/` or `Admin/dist/` has not been built.

---

## 5. Build Frontend & Verify Type Checks

```bash
npm run type-check:all
npm run build
```

Verify production build artifacts exist before starting PM2:

```bash
ls -la frontend/dist/index.html Admin/dist/index.html frontend/dist/googlee1a3dd86bbd786ab.html
```

---

## 6. Start with PM2 (Single-Instance Fork Mode)

> **Important:** Always run in `fork` mode with `instances: 1` (as configured in `deploy/ecosystem.config.cjs`) so in-memory rate-limiting and session revocation remain consistent.

```bash
pm2 start deploy/ecosystem.config.cjs --env production
pm2 save
pm2 startup
# Run the sudo command printed by `pm2 startup`
```

Verify the local Node.js server is healthy:

```bash
pm2 status
curl -s http://127.0.0.1:3000/api/health
# Expected: {"ok":true,"database":"connected"}
```

---

## 7. Configure Nginx & HTTPS (Certbot)

```bash
sudo cp deploy/nginx.lsl-logistics.conf /etc/nginx/sites-available/lsl-logistics
# Replace yourdomain.com with your real domain
sudo nano /etc/nginx/sites-available/lsl-logistics

sudo ln -sf /etc/nginx/sites-available/lsl-logistics /etc/nginx/sites-enabled/lsl-logistics
sudo rm -f /etc/nginx/sites-enabled/default

# For first-time Certbot issuance, obtain the certificate first if SSL files do not yet exist:
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

sudo nginx -t
sudo systemctl reload nginx
```

Verify automatic TLS renewal:

```bash
sudo certbot renew --dry-run
```

---

## 8. Post-Deployment Verification & Bootstrap Admin Cleanup

1. **Public Website & Health:**
   - Open `https://yourdomain.com/` and verify home, services, contact, and track shipment pages load cleanly over HTTPS.
   - Check `https://yourdomain.com/api/health` returns `{"ok":true,"database":"connected"}`.
2. **Verify Initial Production Super Admin Login:**
   - Open `https://yourdomain.com/admin/login`.
   - Sign in with the `ADMIN_EMAIL` and `ADMIN_PASSWORD` configured in `.env`.
   - Confirm dashboard, enquiries, orders, and user management pages load properly.
   - Optionally create a dedicated Super Admin user or rotate credentials in `/admin/users`.
3. **Safely Remove Bootstrap Credentials After Verification:**
   - **Only after** the initial production Super Admin account exists in MongoDB and login has been verified:
     - Remove or blank out `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env` so plaintext admin credentials are no longer stored on disk.
     - Restart PM2 cleanly:
       ```bash
       pm2 restart lsl-logistics --update-env
       ```
     - Re-verify login at `https://yourdomain.com/admin/login`.

---

## 9. Routine Zero-Risk Updates

```bash
cd /var/www/lsl-logistics
git pull origin main
npm ci
npm run build
pm2 restart lsl-logistics --update-env
pm2 logs lsl-logistics --lines 50
```

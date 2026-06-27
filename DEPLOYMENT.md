# DreamVentz Next.js — VPS Deployment Guide (PM2 + Nginx)

This guide walks you through deploying the **Next.js 15 frontend** to a fresh Ubuntu/Debian VPS, in front of your existing **Express + MongoDB backend** at `https://api.dreamventz.com/api`.

---

## 0. Pre-requisites on the VPS

```bash
# Update & install Node 20 LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs git nginx

# Install yarn + pm2
sudo npm install -g yarn pm2

# Verify
node -v   # v20.x
yarn -v
pm2 -v
nginx -v
```

---

## 1. Clone & build the app

```bash
sudo mkdir -p /var/www
cd /var/www
sudo git clone https://github.com/dreamventzz-cyber/DreamVentz.git dreamventz
sudo chown -R $USER:$USER /var/www/dreamventz

cd /var/www/dreamventz/frontend     # or wherever your Next.js project lives
yarn install --frozen-lockfile
```

---

## 2. Environment variables

Create `/var/www/dreamventz/frontend/.env.production`:

```env
NEXT_PUBLIC_API_BASE_URL=https://api.dreamventz.com/api
NEXT_PUBLIC_SITE_URL=https://www.dreamventz.com
NEXT_PUBLIC_WHATSAPP_NUMBER=919137805122
NEXT_PUBLIC_GOOGLE_CLIENT_ID=<your-google-oauth-client-id>
NEXT_PUBLIC_RAZORPAY_KEY_ID=<your-razorpay-live-key>
```

> Never commit `.env.production` to git — keep it in a secrets manager and copy it to the server with `scp` or use a CI secret.

---

## 3. Production build

```bash
cd /var/www/dreamventz/frontend
yarn build
```

This compiles the Next.js app into `.next/`. Build artefacts are reproducible — re-run on every deploy.

---

## 4. Process management with PM2

Create `/var/www/dreamventz/frontend/ecosystem.config.js`:

```js
module.exports = {
  apps: [
    {
      name: "dreamventz-frontend",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3000 -H 127.0.0.1",
      cwd: "/var/www/dreamventz/frontend",
      instances: "max",              // cluster mode — uses all cores
      exec_mode: "cluster",
      autorestart: true,
      max_memory_restart: "1G",
      env_production: {
        NODE_ENV: "production",
      },
    },
  ],
};
```

Start and persist:

```bash
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup systemd            # follow printed command to enable on boot
```

Useful PM2 commands:

```bash
pm2 status
pm2 logs dreamventz-frontend
pm2 restart dreamventz-frontend
pm2 reload dreamventz-frontend  # zero-downtime reload
```

---

## 5. Nginx reverse proxy + HTTPS

Create `/etc/nginx/sites-available/dreamventz.conf`:

```nginx
# HTTP → HTTPS redirect
server {
    listen 80;
    listen [::]:80;
    server_name www.dreamventz.com dreamventz.com;
    return 301 https://www.dreamventz.com$request_uri;
}

# Main HTTPS server
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name www.dreamventz.com;

    # SSL — issued via Let's Encrypt (see step 6)
    ssl_certificate     /etc/letsencrypt/live/www.dreamventz.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/www.dreamventz.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # Compression
    gzip on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_min_length 1024;
    gzip_types text/plain text/css application/json application/javascript
               application/x-javascript text/xml application/xml application/xml+rss text/javascript
               image/svg+xml;

    # Static assets — long cache (Next.js fingerprints filenames)
    location /_next/static/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_cache_valid 200 1y;
        expires 1y;
        access_log off;
        add_header Cache-Control "public, immutable, max-age=31536000";
    }

    # Images, fonts in /public
    location ~* \.(?:ico|css|js|gif|jpe?g|png|webp|svg|woff2?|ttf|eot)$ {
        proxy_pass http://127.0.0.1:3000;
        expires 30d;
        access_log off;
        add_header Cache-Control "public, max-age=2592000";
    }

    # App
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 60s;
    }

    client_max_body_size 25M;
}
```

Enable + test:

```bash
sudo ln -s /etc/nginx/sites-available/dreamventz.conf /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

---

## 6. Free SSL via Let's Encrypt

```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d www.dreamventz.com -d dreamventz.com --redirect

# Test auto-renewal
sudo certbot renew --dry-run
```

Certbot will edit the Nginx config automatically and set up a renewal cron.

---

## 7. Firewall

```bash
sudo ufw allow OpenSSH
sudo ufw allow "Nginx Full"
sudo ufw enable
sudo ufw status
```

---

## 8. CI/CD — one-line deploy script

`/var/www/dreamventz/deploy.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
cd /var/www/dreamventz/frontend
git pull origin main
yarn install --frozen-lockfile
yarn build
pm2 reload dreamventz-frontend
echo "✅ DreamVentz frontend deployed at $(date)"
```

Make it executable:

```bash
chmod +x /var/www/dreamventz/deploy.sh
```

Or wire it up to a GitHub Action that SSHes to the VPS on every `main` push.

---

## 9. Health checks

- Hit `https://www.dreamventz.com/` — should serve the new home page.
- Check `https://www.dreamventz.com/robots.txt` and `/sitemap.xml`.
- Watch logs: `pm2 logs dreamventz-frontend --lines 200`.
- Confirm API connectivity in the browser DevTools network tab — Axios should call `https://api.dreamventz.com/api/...`.

---

## 10. Going further

- **CDN**: put Cloudflare in front of Nginx for free global caching + DDoS protection.
- **Monitoring**: install `pm2 install pm2-logrotate` and consider a free Sentry or BetterStack tier.
- **Backups**: snapshot the VPS weekly. Your MongoDB on the API box should already be on a managed backup plan.

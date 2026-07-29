#!/bin/bash
# ============================================
# Deploy Kasir POS on VM (EC2 / Any Linux VM)
# Serves the app via Nginx on port 80
# ============================================

set -e

APP_DIR="/var/www/kasir-pos"
NGINX_CONF="/etc/nginx/sites-available/kasir-pos"

echo "=========================================="
echo "  Kasir POS - Deploy on VM"
echo "=========================================="

# Update system
echo "[1/5] Updating system packages..."
sudo apt-get update -y

# Install Nginx
echo "[2/5] Installing Nginx..."
sudo apt-get install -y nginx

# Create app directory
echo "[3/5] Setting up application files..."
sudo mkdir -p ${APP_DIR}

# Copy app files to web directory
sudo cp -r "$(dirname "$0")"/* ${APP_DIR}/
sudo rm -f ${APP_DIR}/deploy-vm.sh  # Remove this script from served files

# Set permissions
sudo chown -R www-data:www-data ${APP_DIR}
sudo chmod -R 755 ${APP_DIR}

# Configure Nginx
echo "[4/5] Configuring Nginx..."
sudo tee ${NGINX_CONF} > /dev/null <<'EOF'
server {
    listen 80;
    server_name _;

    root /var/www/kasir-pos;
    index index.html;

    # Enable gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml;

    # Cache static assets
    location ~* \.(css|js|png|jpg|jpeg|gif|ico|svg)$ {
        expires 7d;
        add_header Cache-Control "public, immutable";
    }

    # Service worker - no cache
    location /sw.js {
        expires -1;
        add_header Cache-Control "no-store, no-cache, must-revalidate";
    }

    # SPA fallback
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
}
EOF

# Enable site and disable default
sudo ln -sf ${NGINX_CONF} /etc/nginx/sites-enabled/kasir-pos
sudo rm -f /etc/nginx/sites-enabled/default

# Test nginx config
sudo nginx -t

# Restart Nginx
echo "[5/5] Starting Nginx..."
sudo systemctl restart nginx
sudo systemctl enable nginx

# Get server IP
SERVER_IP=$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4 2>/dev/null || hostname -I | awk '{print $1}')

echo ""
echo "=========================================="
echo "  ✅ Deploy selesai!"
echo "=========================================="
echo ""
echo "  Akses app di: http://${SERVER_IP}"
echo ""
echo "  Untuk HTTPS (optional):"
echo "  sudo apt install certbot python3-certbot-nginx"
echo "  sudo certbot --nginx -d yourdomain.com"
echo ""
echo "=========================================="

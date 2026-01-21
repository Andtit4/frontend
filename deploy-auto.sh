#!/bin/bash

################################################################################
# Script de déploiement automatique vers VPS (sans confirmation)
################################################################################

set -e

# Couleurs
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Configuration
VPS_HOST="72.60.124.186"
VPS_USER="root"
REMOTE_DIR="/opt/ia-assist-frontend"
DASHBOARD_DIR="/var/www/dashboard"
COMPOSE_FILE="docker-compose.podman.yml"

print_header() {
    echo -e "${BLUE}========================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}========================================${NC}"
}

print_success() { echo -e "${GREEN}✓ $1${NC}"; }
print_error() { echo -e "${RED}✗ $1${NC}"; }
print_info() { echo -e "${BLUE}ℹ $1${NC}"; }

# Clear seulement si on a un terminal
[ -t 0 ] && clear 2>/dev/null || true

print_header "🚀 DÉPLOIEMENT AUTOMATIQUE FRONTEND"
echo -e "${BLUE}VPS: $VPS_USER@$VPS_HOST${NC}"
echo -e "${BLUE}Destination: $DASHBOARD_DIR${NC}"
echo ""

# Vérifications
print_header "Vérification des prérequis"

if [ ! -f ".env" ]; then
    print_error "Fichier .env introuvable"
    exit 1
fi

if ! command -v rsync &> /dev/null; then
    print_error "rsync n'est pas installé. Installez-le avec: sudo apt install rsync"
    exit 1
fi

print_success "Prérequis OK"
echo ""

# Transfert avec rsync
print_header "Transfert des fichiers"
print_info "Synchronisation en cours..."

rsync -avz --progress \
    --exclude='node_modules' \
    --exclude='dist' \
    --exclude='.git' \
    --exclude='.vscode' \
    --exclude='.idea' \
    --exclude='*.log' \
    --exclude='.cache' \
    src \
    public \
    index.html \
    "$COMPOSE_FILE" \
    Dockerfile.prod \
    nginx.conf \
    package.json \
    package-lock.json \
    tsconfig.json \
    tsconfig.app.json \
    tsconfig.node.json \
    vite.config.ts \
    .env \
    "$VPS_USER@$VPS_HOST:$REMOTE_DIR/"

if [ $? -eq 0 ]; then
    print_success "Fichiers transférés"
else
    print_error "Erreur lors du transfert"
    exit 1
fi
echo ""

# Déploiement sur le VPS
print_header "Build et déploiement sur le VPS"

ssh -o StrictHostKeyChecking=no "$VPS_USER@$VPS_HOST" << ENDSSH
set -e

cd $REMOTE_DIR

echo "🛑 Arrêt des anciens conteneurs..."
podman-compose -f $COMPOSE_FILE down 2>/dev/null || true

echo "🔨 Build Docker (cela peut prendre 5 minutes)..."
podman-compose -f $COMPOSE_FILE build --no-cache

echo "🚀 Démarrage du conteneur..."
podman-compose -f $COMPOSE_FILE up -d

echo "⏳ Attente du démarrage (20s)..."
sleep 20

echo "📦 Extraction des fichiers depuis le conteneur..."
CONTAINER_ID=\$(podman ps -a --filter "name=ia-assist-frontend" --format "{{.ID}}" | head -1)
if [ ! -z "\$CONTAINER_ID" ]; then
    echo "   Conteneur trouvé: \$CONTAINER_ID"
    sudo rm -rf $DASHBOARD_DIR/*
    podman cp \${CONTAINER_ID}:/usr/share/nginx/html/. $DASHBOARD_DIR/
    sudo chown -R nginx:nginx $DASHBOARD_DIR/
    echo "✅ Fichiers copiés vers $DASHBOARD_DIR"
else
    echo "⚠️  Conteneur non trouvé, tentative alternative..."
    # Essayer de copier depuis dist s'il existe
    if [ -d "dist" ]; then
        sudo rm -rf $DASHBOARD_DIR/*
        sudo cp -r dist/* $DASHBOARD_DIR/
        sudo chown -R nginx:nginx $DASHBOARD_DIR/
        echo "✅ Fichiers copiés depuis dist/"
    fi
fi

echo "🔄 Rechargement de nginx..."
if sudo nginx -t 2>/dev/null; then
    sudo systemctl reload nginx 2>/dev/null || sudo service nginx reload 2>/dev/null || true
    echo "✅ Nginx rechargé"
else
    echo "⚠️  Erreur de configuration nginx, vérification manuelle requise"
fi

echo ""
echo "=========================================="
echo "✅ DÉPLOIEMENT TERMINÉ"
echo "=========================================="
echo "Dashboard: https://dashboard.dzidzoe.com"
echo "Conteneur: podman logs -f ia-assist-frontend"
echo "=========================================="
ENDSSH

print_success "Déploiement terminé"
echo ""
print_header "🎉 SUCCÈS"
echo -e "${GREEN}Dashboard accessible: https://dashboard.dzidzoe.com${NC}"
echo ""


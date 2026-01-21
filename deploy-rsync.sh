#!/bin/bash

################################################################################
# Script de déploiement avec RSYNC (plus robuste pour CloudLinux)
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
COMPOSE_FILE="docker-compose.podman.yml"

print_header() {
    echo -e "${BLUE}========================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}========================================${NC}"
}

print_success() { echo -e "${GREEN}✓ $1${NC}"; }
print_error() { echo -e "${RED}✗ $1${NC}"; }
print_info() { echo -e "${BLUE}ℹ $1${NC}"; }

clear

print_header "🚀 DÉPLOIEMENT FRONTEND AVEC RSYNC"
echo -e "${BLUE}VPS: $VPS_USER@$VPS_HOST:6011${NC}"
echo ""

# Confirmation
read -p "Continuer le déploiement ? (y/n) " -n 1 -r
echo ""
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    print_error "Déploiement annulé"
    exit 0
fi

# Vérifications
print_header "Vérification des prérequis"

if [ ! -f ".env" ]; then
    print_error "Fichier .env introuvable"
    exit 1
fi

API_URL=$(grep VITE_API_URL .env | cut -d '=' -f2)
print_info "URL de l'API: $API_URL"

if ! command -v rsync &> /dev/null; then
    print_error "rsync n'est pas installé. Installez-le avec: sudo apt install rsync"
    exit 1
fi

print_success "Prérequis OK"
echo ""

# Création du dossier distant
print_header "Préparation du VPS"
print_info "Création du dossier $REMOTE_DIR..."
ssh -o StrictHostKeyChecking=no "$VPS_USER@$VPS_HOST" "mkdir -p $REMOTE_DIR"
print_success "Dossier créé"
echo ""

# Transfert avec rsync
print_header "Transfert des fichiers (rsync)"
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
print_header "Déploiement Docker sur le VPS"

ssh -o StrictHostKeyChecking=no "$VPS_USER@$VPS_HOST" << 'ENDSSH'
set -e

cd /opt/ia-assist-frontend

echo "📦 Vérification de Podman..."
if ! command -v podman &> /dev/null; then
    echo "⚠️  Installation de Podman..."
    yum install -y podman podman-compose 2>/dev/null || dnf install -y podman podman-compose
fi

if ! command -v podman-compose &> /dev/null; then
    echo "⚠️  Installation de podman-compose..."
    pip3 install podman-compose 2>/dev/null || (yum install -y python3-pip && pip3 install podman-compose)
fi

echo "🛑 Arrêt des anciens conteneurs..."
podman-compose -f docker-compose.podman.yml down 2>/dev/null || true

echo "🗑️  Nettoyage..."
podman image prune -f 2>/dev/null || true

echo "🔨 Build Docker (cela peut prendre 5 minutes)..."
podman-compose -f docker-compose.podman.yml build --no-cache

echo "🚀 Démarrage du conteneur..."
podman-compose -f docker-compose.podman.yml up -d

echo "⏳ Attente (15s)..."
sleep 15

echo "📦 Copie des fichiers vers /var/www/dashboard/..."
# Extraire les fichiers du conteneur ou copier depuis dist
if [ -d "dist" ]; then
    echo "   Copie depuis dist/ local..."
    sudo rm -rf /var/www/dashboard/*
    sudo cp -r dist/* /var/www/dashboard/
    sudo chown -R nginx:nginx /var/www/dashboard/
    echo "✅ Fichiers copiés vers /var/www/dashboard/"
else
    echo "   Extraction depuis le conteneur..."
    CONTAINER_ID=$(podman ps -a --filter "name=ia-assist-frontend" --format "{{.ID}}" | head -1)
    if [ ! -z "$CONTAINER_ID" ]; then
        podman cp ${CONTAINER_ID}:/usr/share/nginx/html/. /var/www/dashboard/ 2>/dev/null || true
        sudo chown -R nginx:nginx /var/www/dashboard/
        echo "✅ Fichiers extraits depuis le conteneur"
    else
        echo "⚠️  Impossible de trouver le conteneur"
    fi
fi

echo "🔄 Rechargement de nginx..."
sudo nginx -t && sudo systemctl reload nginx 2>/dev/null || sudo service nginx reload 2>/dev/null || echo "⚠️  Rechargement manuel de nginx requis"

echo "🏥 Test de santé..."
if curl -f http://localhost:6011/health > /dev/null 2>&1; then
    echo "✅ Frontend opérationnel"
else
    echo "⚠️  Le frontend ne répond pas encore"
    echo "Vérifiez les logs: podman logs ia-assist-frontend"
fi

echo "🔥 Configuration du firewall..."
if command -v firewall-cmd &> /dev/null; then
    firewall-cmd --permanent --add-port=6011/tcp 2>/dev/null || true
    firewall-cmd --reload 2>/dev/null || true
    echo "✅ Firewall configuré"
elif command -v ufw &> /dev/null; then
    ufw allow 6011/tcp
    echo "✅ Firewall configuré"
fi

echo ""
echo "=========================================="
echo "✅ DÉPLOIEMENT TERMINÉ"
echo "=========================================="
echo "Frontend: http://72.60.124.186:6011"
echo "Logs: podman logs -f ia-assist-frontend"
echo "=========================================="
ENDSSH

print_success "Déploiement terminé"
echo ""
print_header "🎉 SUCCÈS"
echo -e "${GREEN}Frontend accessible: http://72.60.124.186:6011${NC}"
echo ""


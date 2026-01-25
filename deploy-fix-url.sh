#!/bin/bash

################################################################################
# Script de déploiement avec correction de l'URL API
# Force un rebuild complet avec la bonne configuration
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

clear

print_header "🔧 DÉPLOIEMENT AVEC CORRECTION URL API"

# Vérifier le fichier .env local
if [ ! -f ".env" ]; then
    print_error "Fichier .env introuvable dans le répertoire frontend"
    exit 1
fi

# Afficher la valeur actuelle
CURRENT_URL=$(grep "VITE_API_URL" .env | cut -d '=' -f2 | tr -d '"' | tr -d "'" || echo "")
print_info "URL API actuelle dans .env: $CURRENT_URL"

# Demander confirmation ou correction
echo ""
read -p "Voulez-vous corriger l'URL API ? (y/n) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    read -p "Entrez la nouvelle URL API (ex: https://api.dzidzoe.com): " NEW_URL
    if [ ! -z "$NEW_URL" ]; then
        # Supprimer le slash final
        NEW_URL=$(echo "$NEW_URL" | sed 's/\/$//')
        
        # Corriger le fichier .env
        if grep -q "VITE_API_URL" .env; then
            sed -i "s|VITE_API_URL=.*|VITE_API_URL=$NEW_URL|" .env
        else
            echo "VITE_API_URL=$NEW_URL" >> .env
        fi
        print_success "Fichier .env mis à jour avec: $NEW_URL"
    fi
fi

# Vérifier à nouveau
FINAL_URL=$(grep "VITE_API_URL" .env | cut -d '=' -f2 | tr -d '"' | tr -d "'")
print_info "URL qui sera utilisée pour le build: $FINAL_URL"

# Vérifier que l'URL ne contient pas de doublon
if [[ "$FINAL_URL" == *"dashboard.dzidzoe.com"* ]] && [[ "$FINAL_URL" == *"api.dzidzoe.com"* ]]; then
    print_error "⚠️  ATTENTION: L'URL contient toujours un doublon !"
    print_error "L'URL devrait être: https://api.dzidzoe.com"
    read -p "Voulez-vous continuer quand même ? (y/n) " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

echo ""
read -p "Continuer le déploiement avec rebuild complet ? (y/n) " -n 1 -r
echo ""
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    print_error "Déploiement annulé"
    exit 0
fi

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

# Déploiement sur le VPS avec rebuild FORCÉ
print_header "Build et déploiement sur le VPS"
print_info "⚠️  REBUILD COMPLET - Cela peut prendre 5-10 minutes..."

ssh -o StrictHostKeyChecking=no "$VPS_USER@$VPS_HOST" << ENDSSH
set -e

cd $REMOTE_DIR

echo "📋 Vérification du fichier .env..."
if [ -f .env ]; then
    echo "VITE_API_URL dans .env:"
    grep "VITE_API_URL" .env || echo "⚠️  VITE_API_URL non trouvé"
else
    echo "⚠️  Fichier .env introuvable"
fi
echo ""

echo "🛑 Arrêt des anciens conteneurs..."
podman-compose -f $COMPOSE_FILE down 2>/dev/null || true

echo "🗑️  Nettoyage des anciens builds..."
podman image rm ia-assist-frontend 2>/dev/null || true
podman system prune -f 2>/dev/null || true

echo "🔨 Build Docker FORCÉ (cela peut prendre 5-10 minutes)..."
podman-compose -f $COMPOSE_FILE build --no-cache --pull

echo "🚀 Démarrage du conteneur..."
podman-compose -f $COMPOSE_FILE up -d

echo "⏳ Attente du démarrage (30s)..."
sleep 30

echo "📦 Extraction des fichiers depuis le conteneur..."
CONTAINER_ID=\$(podman ps -a --filter "name=ia-assist-frontend" --format "{{.ID}}" | head -1)
if [ ! -z "\$CONTAINER_ID" ]; then
    echo "   Conteneur trouvé: \$CONTAINER_ID"
    sudo rm -rf $DASHBOARD_DIR/*
    podman cp \${CONTAINER_ID}:/usr/share/nginx/html/. $DASHBOARD_DIR/
    sudo chown -R nginx:nginx $DASHBOARD_DIR/
    echo "✅ Fichiers copiés vers $DASHBOARD_DIR"
    
    # Vérifier l'URL dans les fichiers buildés
    echo ""
    echo "🔍 Vérification de l'URL dans les fichiers buildés..."
    if [ -f $DASHBOARD_DIR/assets/index-*.js ]; then
        echo "Recherche de l'URL API dans les fichiers JS:"
        grep -o "https://[^\"']*api[^\"']*" $DASHBOARD_DIR/assets/index-*.js | head -3 || echo "Aucune URL trouvée"
    fi
else
    echo "⚠️  Conteneur non trouvé"
    podman ps -a | grep frontend || echo "Aucun conteneur frontend"
fi

echo "🔄 Rechargement de nginx..."
if sudo nginx -t 2>/dev/null; then
    sudo systemctl reload nginx 2>/dev/null || sudo service nginx reload 2>/dev/null || true
    echo "✅ Nginx rechargé"
else
    echo "⚠️  Erreur de configuration nginx"
fi

echo ""
echo "=========================================="
echo "✅ DÉPLOIEMENT TERMINÉ"
echo "=========================================="
echo "Dashboard: https://dashboard.dzidzoe.com"
echo "Vérifiez la console du navigateur pour confirmer l'URL API"
echo "=========================================="
ENDSSH

print_success "Déploiement terminé"
echo ""
print_header "🎉 SUCCÈS"
echo -e "${GREEN}Dashboard accessible: https://dashboard.dzidzoe.com${NC}"
echo ""
print_info "⚠️  IMPORTANT: Videz le cache de votre navigateur (Ctrl+Shift+R) pour voir les changements"
echo ""





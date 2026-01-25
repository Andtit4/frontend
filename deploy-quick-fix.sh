#!/bin/bash

################################################################################
# Déploiement rapide avec correction URL (sans rebuild complet si possible)
# Utilise le code corrigé qui remplace dashboard.dzidzoe.com par api.dzidzoe.com
################################################################################

set -e

VPS_HOST="72.60.124.186"
VPS_USER="root"
REMOTE_DIR="/opt/ia-assist-frontend"
DASHBOARD_DIR="/var/www/dashboard"
COMPOSE_FILE="docker-compose.podman.yml"

echo "🚀 DÉPLOIEMENT RAPIDE AVEC CORRECTION URL"
echo ""

# Vérifier le .env local
if [ ! -f ".env" ]; then
    echo "❌ Fichier .env introuvable"
    exit 1
fi

# Afficher l'URL actuelle
CURRENT_URL=$(grep "VITE_API_URL" .env | cut -d '=' -f2 | tr -d '"' | tr -d "'" || echo "")
echo "📋 URL API dans .env: $CURRENT_URL"
echo ""

# S'assurer que l'URL est correcte
if [[ "$CURRENT_URL" != *"api.dzidzoe.com"* ]] || [[ "$CURRENT_URL" == *"dashboard"* ]]; then
    echo "⚠️  L'URL ne semble pas correcte. Voulez-vous la corriger ? (y/n)"
    read -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        sed -i "s|VITE_API_URL=.*|VITE_API_URL=https://api.dzidzoe.com|" .env
        echo "✅ URL corrigée dans .env"
    fi
fi

echo "📤 Transfert des fichiers..."
rsync -avz --progress \
    --exclude='node_modules' \
    --exclude='dist' \
    --exclude='.git' \
    src \
    "$VPS_USER@$VPS_HOST:$REMOTE_DIR/"

echo ""
echo "🔨 Rebuild sur le VPS..."
ssh -o StrictHostKeyChecking=no "$VPS_USER@$VPS_HOST" << ENDSSH
cd $REMOTE_DIR

echo "🛑 Arrêt du conteneur..."
podman-compose -f $COMPOSE_FILE down 2>/dev/null || true

echo "🔨 Build (cela peut prendre 5 minutes)..."
podman-compose -f $COMPOSE_FILE build --no-cache

echo "🚀 Démarrage..."
podman-compose -f $COMPOSE_FILE up -d

echo "⏳ Attente (30s)..."
sleep 30

echo "📦 Extraction des fichiers..."
CONTAINER_ID=\$(podman ps -a --filter "name=ia-assist-frontend" --format "{{.ID}}" | head -1)
if [ ! -z "\$CONTAINER_ID" ]; then
    sudo rm -rf $DASHBOARD_DIR/*
    podman cp \${CONTAINER_ID}:/usr/share/nginx/html/. $DASHBOARD_DIR/
    sudo chown -R nginx:nginx $DASHBOARD_DIR/
    echo "✅ Fichiers déployés"
fi

echo "🔄 Rechargement nginx..."
sudo systemctl reload nginx 2>/dev/null || true

echo "✅ Terminé"
ENDSSH

echo ""
echo "✅ Déploiement terminé !"
echo "⚠️  IMPORTANT: Videz le cache du navigateur (Ctrl+Shift+R)"
echo ""





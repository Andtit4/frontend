#!/bin/bash

set -e

echo "🔧 Correction du problème CSS"
echo ""

# 1. Transférer le Dockerfile et nginx.conf corrects
echo "📤 Transfert des fichiers de configuration..."
scp -o StrictHostKeyChecking=no \
    Dockerfile.prod \
    nginx.conf \
    .dockerignore \
    root@72.60.124.186:/opt/ia-assist-frontend/

echo "✅ Fichiers transférés"
echo ""

# 2. Rebuilder sur le VPS
echo "🔨 Rebuild complet sur le VPS..."
ssh -o StrictHostKeyChecking=no root@72.60.124.186 << 'ENDSSH'
cd /opt/ia-assist-frontend

echo "🛑 Arrêt du conteneur..."
podman-compose -f docker-compose.podman.yml down

echo "🗑️  Suppression des anciennes images..."
podman rmi localhost/ia-assist-frontend_frontend:latest 2>/dev/null || true

echo "🔨 Build (avec affichage détaillé)..."
podman-compose -f docker-compose.podman.yml build --no-cache --progress=plain 2>&1 | tail -50

echo ""
echo "🚀 Démarrage..."
podman-compose -f docker-compose.podman.yml up -d

echo "⏳ Attente (10s)..."
sleep 10

echo ""
echo "🔍 Vérification du contenu du conteneur..."
podman exec ia-assist-frontend ls -lah /usr/share/nginx/html/assets/ | grep -E "\.css|\.js" | head -10

echo ""
echo "🏥 Test de santé..."
curl -s http://localhost:6011/health

echo ""
echo "✅ Déploiement terminé !"

ENDSSH

echo ""
echo "🎉 Correction appliquée !"
echo "Frontend: http://72.60.124.186:6011"








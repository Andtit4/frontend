#!/bin/bash

################################################################################
# Déploiement avec BUILD LOCAL (évite les problèmes de cache)
################################################################################

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

VPS_HOST="72.60.124.186"
VPS_USER="root"

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}🔨 BUILD LOCAL + DÉPLOIEMENT${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# 1. Build local
echo -e "${BLUE}📦 Build local en cours...${NC}"
npm run build-only

if [ ! -d "dist" ]; then
    echo -e "${RED}❌ Erreur: dist/ non créé${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Build local réussi${NC}"
echo ""

# 2. Créer une archive avec dist/
echo -e "${BLUE}📁 Création de l'archive...${NC}"
ARCHIVE="frontend-dist-$(date +%Y%m%d-%H%M%S).tar.gz"
tar -czf "$ARCHIVE" dist/

echo -e "${GREEN}✅ Archive créée: $ARCHIVE${NC}"
echo ""

# 3. Transférer
echo -e "${BLUE}📤 Transfert vers le VPS...${NC}"
scp -o StrictHostKeyChecking=no "$ARCHIVE" "$VPS_USER@$VPS_HOST:/tmp/"

echo -e "${GREEN}✅ Transfert terminé${NC}"
echo ""

# 4. Déployer sur le VPS
echo -e "${BLUE}🚀 Déploiement sur le VPS...${NC}"

ssh -o StrictHostKeyChecking=no "$VPS_USER@$VPS_HOST" << ENDSSH
set -e

cd /tmp
tar -xzf $ARCHIVE

echo "📋 Copie des fichiers dans le conteneur..."
podman exec ia-assist-frontend rm -rf /usr/share/nginx/html/*
podman cp dist/. ia-assist-frontend:/usr/share/nginx/html/

echo "🔧 Restoration de la config nginx..."
podman cp /opt/ia-assist-frontend/nginx.conf ia-assist-frontend:/etc/nginx/conf.d/default.conf

echo "🔄 Redémarrage de nginx..."
podman exec ia-assist-frontend nginx -s reload

echo "✅ Déploiement terminé !"
echo ""
echo "🔍 Vérification du contenu..."
podman exec ia-assist-frontend ls -lah /usr/share/nginx/html/assets/*.css

rm -f /tmp/$ARCHIVE /tmp/dist -rf

ENDSSH

# Nettoyage local
rm -f "$ARCHIVE"

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}🎉 DÉPLOIEMENT RÉUSSI${NC}"
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Frontend: http://72.60.124.186:6011${NC}"
echo ""
echo -e "${BLUE}📝 Pour éviter le cache:${NC}"
echo "  1. Navigation privée (Ctrl+Shift+N)"
echo "  2. Ou vider le cache (Ctrl+Shift+Delete)"
echo ""








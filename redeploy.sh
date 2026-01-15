#!/bin/bash

################################################################################
# Script de redéploiement rapide (nettoie avant de redéployer)
################################################################################

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

VPS_HOST="72.60.124.186"
VPS_USER="root"
REMOTE_DIR="/opt/ia-assist-frontend"

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}🧹 NETTOYAGE ET REDÉPLOIEMENT${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# Nettoyer le VPS
echo -e "${BLUE}ℹ Nettoyage du dossier distant...${NC}"
ssh -o StrictHostKeyChecking=no "$VPS_USER@$VPS_HOST" << 'ENDSSH'
set -e

echo "🛑 Arrêt des conteneurs..."
cd /opt/ia-assist-frontend 2>/dev/null || true
podman-compose -f docker-compose.podman.yml down 2>/dev/null || true

echo "🗑️  Suppression des anciens fichiers..."
rm -rf /opt/ia-assist-frontend/*

echo "✅ Nettoyage terminé"
ENDSSH

echo -e "${GREEN}✓ VPS nettoyé${NC}"
echo ""

# Redéployer avec rsync
echo -e "${BLUE}ℹ Lancement du redéploiement...${NC}"
./deploy-rsync.sh








#!/bin/bash

# Script rapide pour transférer le Dockerfile corrigé et rebuilder

echo "📤 Transfert du Dockerfile corrigé..."
scp -o StrictHostKeyChecking=no Dockerfile.prod root@72.60.124.186:/opt/ia-assist-frontend/

echo "🔨 Rebuild sur le VPS..."
ssh -o StrictHostKeyChecking=no root@72.60.124.186 << 'ENDSSH'
cd /opt/ia-assist-frontend
podman-compose -f docker-compose.podman.yml build --no-cache
podman-compose -f docker-compose.podman.yml up -d
echo "✅ Terminé !"
ENDSSH

echo ""
echo "🎉 Déploiement terminé !"
echo "Frontend: http://72.60.124.186:6011"








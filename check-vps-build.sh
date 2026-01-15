#!/bin/bash

echo "🔍 Vérification du dossier dist sur le VPS"

ssh -o StrictHostKeyChecking=no root@72.60.124.186 << 'ENDSSH'

echo "📁 Contenu de /opt/ia-assist-frontend:"
ls -la /opt/ia-assist-frontend/ | grep -v node_modules

echo ""
echo "📁 Contenu de /opt/ia-assist-frontend/dist (si existe):"
ls -la /opt/ia-assist-frontend/dist/ 2>/dev/null || echo "❌ dist/ n'existe pas"

echo ""
echo "📁 Contenu de /opt/ia-assist-frontend/dist/assets (si existe):"
ls -lah /opt/ia-assist-frontend/dist/assets/*.css 2>/dev/null || echo "❌ Pas de fichiers CSS"

ENDSSH








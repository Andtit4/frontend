#!/bin/bash

################################################################################
# Script pour vérifier la configuration nginx sur le VPS
################################################################################

VPS_HOST="72.60.124.186"
VPS_USER="root"

echo "🔍 Vérification de la configuration nginx sur le VPS..."
echo ""

ssh -o StrictHostKeyChecking=no "$VPS_USER@$VPS_HOST" << 'ENDSSH'
echo "=== Configuration nginx pour dashboard.dzidzoe.com ==="
if [ -f /etc/nginx/sites-enabled/dashboard.dzidzoe.com ]; then
    echo "Fichier: /etc/nginx/sites-enabled/dashboard.dzidzoe.com"
    cat /etc/nginx/sites-enabled/dashboard.dzidzoe.com
elif [ -f /etc/nginx/conf.d/dashboard.dzidzoe.com.conf ]; then
    echo "Fichier: /etc/nginx/conf.d/dashboard.dzidzoe.com.conf"
    cat /etc/nginx/conf.d/dashboard.dzidzoe.com.conf
else
    echo "⚠️  Aucune configuration trouvée pour dashboard.dzidzoe.com"
    echo ""
    echo "Fichiers nginx disponibles:"
    ls -la /etc/nginx/sites-enabled/ 2>/dev/null || echo "sites-enabled non trouvé"
    ls -la /etc/nginx/conf.d/ 2>/dev/null || echo "conf.d non trouvé"
fi

echo ""
echo "=== Configuration nginx pour api.dzidzoe.com ==="
if [ -f /etc/nginx/sites-enabled/api.dzidzoe.com ]; then
    echo "Fichier: /etc/nginx/sites-enabled/api.dzidzoe.com"
    cat /etc/nginx/sites-enabled/api.dzidzoe.com
elif [ -f /etc/nginx/conf.d/api.dzidzoe.com.conf ]; then
    echo "Fichier: /etc/nginx/conf.d/api.dzidzoe.com.conf"
    cat /etc/nginx/conf.d/api.dzidzoe.com.conf
else
    echo "⚠️  Aucune configuration trouvée pour api.dzidzoe.com"
fi

echo ""
echo "=== Test de l'URL API ==="
echo "Test: curl -I https://api.dzidzoe.com/api/v1/health"
curl -I https://api.dzidzoe.com/api/v1/health 2>&1 | head -5

echo ""
echo "=== Test de l'URL Dashboard ==="
echo "Test: curl -I https://dashboard.dzidzoe.com/api/v1/health"
curl -I https://dashboard.dzidzoe.com/api/v1/health 2>&1 | head -5

echo ""
echo "=== Fichiers buildés frontend ==="
if [ -d /var/www/dashboard/assets ]; then
    echo "Recherche de l'URL API dans les fichiers JS:"
    grep -o "https://[^\"']*api[^\"']*" /var/www/dashboard/assets/index-*.js 2>/dev/null | head -5 || echo "Aucune URL trouvée"
fi
ENDSSH





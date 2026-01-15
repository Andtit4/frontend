#!/bin/bash

echo "🔍 Diagnostic du conteneur frontend"
echo ""

ssh -o StrictHostKeyChecking=no root@72.60.124.186 << 'ENDSSH'

echo "📁 Contenu de /usr/share/nginx/html dans le conteneur:"
podman exec ia-assist-frontend ls -lah /usr/share/nginx/html/

echo ""
echo "📁 Contenu de /usr/share/nginx/html/assets:"
podman exec ia-assist-frontend ls -lah /usr/share/nginx/html/assets/ | head -20

echo ""
echo "📄 index.html:"
podman exec ia-assist-frontend cat /usr/share/nginx/html/index.html

echo ""
echo "🔧 Configuration Nginx:"
podman exec ia-assist-frontend cat /etc/nginx/conf.d/default.conf

echo ""
echo "📊 Taille des fichiers CSS:"
podman exec ia-assist-frontend du -h /usr/share/nginx/html/assets/*.css

ENDSSH








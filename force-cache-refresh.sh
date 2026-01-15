#!/bin/bash

echo "🔄 Forcer le rechargement du cache navigateur"
echo ""

# Ajouter un paramètre de version aux assets pour forcer le rechargement
TIMESTAMP=$(date +%s)

ssh -o StrictHostKeyChecking=no root@72.60.124.186 << ENDSSH
cd /opt/ia-assist-frontend

# Créer un nouveau index.html avec cache buster
cat > /tmp/index-cachebust.html << 'EOF'
<!doctype html>
<html lang="">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" href="/favicon.ico" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>TailAdmin - Tailwind CSS Admin Dashboard Template</title>
    <script type="module" crossorigin src="/assets/index-Duez0_Ei.js?v=${TIMESTAMP}"></script>
    <link rel="stylesheet" crossorigin href="/assets/index-Dgq2LyxM.css?v=${TIMESTAMP}">
  </head>
  <body class="dark:bg-gray-900">
    <div id="app"></div>
  </body>
</html>
EOF

# Copier dans le conteneur
podman cp /tmp/index-cachebust.html ia-assist-frontend:/usr/share/nginx/html/index.html

echo "✅ Cache buster appliqué avec version: ${TIMESTAMP}"
echo "🌐 Rechargez http://72.60.124.186:6011"

ENDSSH

echo ""
echo "✅ Terminé ! Rechargez la page dans votre navigateur."








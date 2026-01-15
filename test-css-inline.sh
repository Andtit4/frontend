#!/bin/bash

# Créer une page avec CSS INLINE pour tester
ssh -o StrictHostKeyChecking=no root@72.60.124.186 << 'ENDSSH'

podman exec ia-assist-frontend sh -c 'cat > /usr/share/nginx/html/test-inline.html << EOF
<!DOCTYPE html>
<html>
<head>
    <title>Test CSS Inline</title>
    <style>
        body { background-color: blue; padding: 20px; }
        h1 { color: white; font-size: 32px; font-weight: bold; }
        .box { background-color: red; color: white; padding: 16px; margin-top: 16px; }
    </style>
</head>
<body>
    <h1>Test CSS Inline</h1>
    <p style="color: white;">Si vous voyez du fond bleu, le CSS INLINE fonctionne !</p>
    <div class="box">Boîte rouge</div>
    <hr style="border-color: white;">
    <p style="color: yellow; font-size: 20px;">Maintenant testons le CSS externe :</p>
    <link rel="stylesheet" href="/assets/index-Dgq2LyxM.css">
    <div class="text-white bg-gray-800 p-4 mt-4">
        Si vous voyez cette boîte grise avec texte blanc, le CSS Tailwind fonctionne !
    </div>
</body>
</html>
EOF'

echo "✅ Page de test inline créée"
echo "🌐 Test 1 : http://72.60.124.186:6011/test-inline.html"
echo ""
echo "📋 Instructions :"
echo "1. Ouvrez en NAVIGATION PRIVÉE (Ctrl+Shift+N)"
echo "2. Si vous voyez du BLEU = CSS inline OK, mais CSS externe KO"
echo "3. Si vous ne voyez QUE du blanc = Problème navigateur"

ENDSSH








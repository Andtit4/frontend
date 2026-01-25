#!/bin/bash

################################################################################
# Script pour corriger la variable VITE_API_URL sur le VPS
################################################################################

set -e

# Couleurs
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Configuration
VPS_HOST="72.60.124.186"
VPS_USER="root"
REMOTE_DIR="/opt/ia-assist-frontend"

print_header() {
    echo -e "${BLUE}========================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}========================================${NC}"
}

print_success() { echo -e "${GREEN}✓ $1${NC}"; }
print_error() { echo -e "${RED}✗ $1${NC}"; }
print_info() { echo -e "${BLUE}ℹ $1${NC}"; }

print_header "🔧 CORRECTION DE LA CONFIGURATION VPS"

# Demander la bonne URL de l'API
echo ""
read -p "Entrez l'URL correcte de l'API (ex: https://api.dzidzoe.com): " API_URL
if [ -z "$API_URL" ]; then
    print_error "URL vide, utilisation de https://api.dzidzoe.com par défaut"
    API_URL="https://api.dzidzoe.com"
fi

# Supprimer le slash final
API_URL=$(echo "$API_URL" | sed 's/\/$//')

print_info "URL de l'API: $API_URL"
echo ""

# Se connecter au VPS et corriger
ssh -o StrictHostKeyChecking=no "$VPS_USER@$VPS_HOST" << ENDSSH
set -e

cd $REMOTE_DIR

echo "📝 Vérification du fichier .env actuel..."
if [ -f .env ]; then
    echo "Contenu actuel de VITE_API_URL:"
    grep "VITE_API_URL" .env || echo "Variable VITE_API_URL non trouvée"
    echo ""
    
    # Sauvegarder l'ancien fichier
    cp .env .env.backup.\$(date +%Y%m%d_%H%M%S)
    echo "✅ Backup créé"
    
    # Corriger ou ajouter VITE_API_URL
    if grep -q "VITE_API_URL" .env; then
        # Remplacer la ligne existante
        sed -i "s|VITE_API_URL=.*|VITE_API_URL=$API_URL|" .env
        echo "✅ VITE_API_URL mis à jour"
    else
        # Ajouter la variable
        echo "" >> .env
        echo "VITE_API_URL=$API_URL" >> .env
        echo "✅ VITE_API_URL ajouté"
    fi
    
    echo ""
    echo "Nouveau contenu:"
    grep "VITE_API_URL" .env
else
    echo "⚠️  Fichier .env introuvable, création..."
    echo "VITE_API_URL=$API_URL" > .env
    echo "✅ Fichier .env créé"
fi

echo ""
echo "🔄 Rebuild nécessaire pour appliquer les changements"
echo "   Exécutez: cd $REMOTE_DIR && podman-compose -f docker-compose.podman.yml build --no-cache"
ENDSSH

print_success "Configuration corrigée sur le VPS"
echo ""
print_info "⚠️  IMPORTANT: Vous devez maintenant rebuilder le frontend pour appliquer les changements"
echo ""
print_info "Commandes à exécuter sur le VPS:"
echo "  cd $REMOTE_DIR"
echo "  podman-compose -f docker-compose.podman.yml build --no-cache"
echo "  podman-compose -f docker-compose.podman.yml up -d"
echo ""





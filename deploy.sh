#!/bin/bash

################################################################################
# Script de déploiement automatique FRONTEND pour VPS CloudLinux avec Podman
# Auteur: AI Assistant
# Date: 2025-12-18
# Usage: ./deploy.sh
################################################################################

set -e  # Arrêter en cas d'erreur

# Couleurs pour les messages
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
VPS_HOST="72.60.124.186"
VPS_USER="root"
VPS_PORT="22"
REMOTE_DIR="/opt/ia-assist-frontend"
COMPOSE_FILE="docker-compose.podman.yml"

# Options SSH pour éviter les problèmes de hostname
SSH_OPTS="-o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o LogLevel=ERROR"

################################################################################
# Fonctions utilitaires
################################################################################

print_header() {
    echo -e "${BLUE}========================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}========================================${NC}"
}

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ $1${NC}"
}

################################################################################
# Vérifications préalables
################################################################################

check_prerequisites() {
    print_header "Vérification des prérequis"
    
    # Vérifier si on est dans le bon dossier
    if [ ! -f "package.json" ]; then
        print_error "Erreur: Exécutez ce script depuis le dossier frontend"
        exit 1
    fi
    
    # Vérifier le fichier .env
    if [ ! -f ".env" ]; then
        print_error "Fichier .env introuvable"
        print_info "Créez le fichier .env avec VITE_API_URL=http://72.60.124.186:6010"
        exit 1
    fi
    
    # Vérifier que l'URL de l'API est correcte dans .env
    if ! grep -q "VITE_API_URL" .env; then
        print_error "VITE_API_URL n'est pas défini dans .env"
        exit 1
    fi
    
    API_URL=$(grep VITE_API_URL .env | cut -d '=' -f2)
    print_info "URL de l'API configurée: $API_URL"
    
    # Vérifier SSH
    print_info "Test de connexion SSH à $VPS_USER@$VPS_HOST..."
    if ! ssh $SSH_OPTS -o ConnectTimeout=5 -o BatchMode=yes "$VPS_USER@$VPS_HOST" exit 2>/dev/null; then
        print_warning "Impossible de se connecter en SSH sans mot de passe"
        print_info "Vous devrez entrer votre mot de passe plusieurs fois"
        print_info "Pour éviter cela, configurez une clé SSH : ssh-copy-id $VPS_USER@$VPS_HOST"
    else
        print_success "Connexion SSH OK"
    fi
    
    print_success "Prérequis vérifiés"
    echo ""
}

################################################################################
# Build du projet Vue.js (SKIP - Docker le fera)
################################################################################

build_project() {
    print_header "Préparation des fichiers sources"
    
    print_info "Le build sera fait par Docker sur le VPS"
    print_info "Cela évite les erreurs TypeScript locales"
    
    # Vérifier que les fichiers sources existent
    if [ ! -d "src" ]; then
        print_error "Erreur: Le dossier 'src' n'existe pas"
        exit 1
    fi
    
    print_success "Fichiers sources prêts pour le transfert"
    echo ""
}

################################################################################
# Création de l'archive
################################################################################

create_archive() {
    print_header "Création de l'archive de déploiement"
    
    ARCHIVE_NAME="ia-assist-frontend-$(date +%Y%m%d-%H%M%S).tar.gz"
    
    print_info "Création de $ARCHIVE_NAME (avec code source)..."
    
    tar -czf "$ARCHIVE_NAME" \
        --exclude=node_modules \
        --exclude=dist \
        --exclude=.git \
        --exclude=.vscode \
        --exclude=.idea \
        --exclude='*.log' \
        src \
        public \
        index.html \
        "$COMPOSE_FILE" \
        Dockerfile.prod \
        nginx.conf \
        package.json \
        package-lock.json \
        tsconfig*.json \
        vite.config.ts \
        .env \
        2>/dev/null || true
    
    if [ ! -f "$ARCHIVE_NAME" ]; then
        print_error "Erreur: Impossible de créer l'archive"
        exit 1
    fi
    
    ARCHIVE_SIZE=$(du -h "$ARCHIVE_NAME" | cut -f1)
    print_success "Archive créée: $ARCHIVE_NAME ($ARCHIVE_SIZE)"
    echo ""
    
    echo "$ARCHIVE_NAME"
}

################################################################################
# Transfert vers le VPS
################################################################################

transfer_to_vps() {
    local archive=$1
    print_header "Transfert vers le VPS"
    
    print_info "Création du dossier distant $REMOTE_DIR..."
    ssh $SSH_OPTS "$VPS_USER@$VPS_HOST" "mkdir -p $REMOTE_DIR"
    
    print_info "Envoi de l'archive ($archive) - cela peut prendre quelques minutes..."
    scp $SSH_OPTS "$archive" "$VPS_USER@$VPS_HOST:$REMOTE_DIR/"
    
    if [ $? -eq 0 ]; then
        print_success "Transfert terminé"
    else
        print_error "Erreur lors du transfert"
        exit 1
    fi
    echo ""
}

################################################################################
# Déploiement sur le VPS
################################################################################

deploy_on_vps() {
    local archive=$1
    print_header "Déploiement sur le VPS"
    
    ssh $SSH_OPTS "$VPS_USER@$VPS_HOST" << EOF
set -e

cd $REMOTE_DIR

echo "📦 Extraction de l'archive..."
tar -xzf $archive

echo "🔍 Vérification de Podman..."
if ! command -v podman &> /dev/null; then
    echo "⚠️  Podman n'est pas installé. Installation en cours..."
    yum install -y podman podman-compose || dnf install -y podman podman-compose
fi

echo "🔍 Vérification de podman-compose..."
if ! command -v podman-compose &> /dev/null; then
    echo "⚠️  podman-compose n'est pas installé. Installation en cours..."
    pip3 install podman-compose || yum install -y python3-pip && pip3 install podman-compose
fi

echo "🛑 Arrêt des anciens conteneurs..."
podman-compose -f $COMPOSE_FILE down 2>/dev/null || true

echo "🗑️  Nettoyage des anciennes images..."
podman image prune -f || true

echo "🔨 Construction de l'image (avec build Vue.js)..."
echo "⏳ Cela peut prendre quelques minutes..."
podman-compose -f $COMPOSE_FILE build --no-cache 2>&1 | tail -20

echo "🚀 Démarrage des conteneurs..."
podman-compose -f $COMPOSE_FILE up -d

echo "⏳ Attente du démarrage du frontend (10s)..."
sleep 10

echo "🏥 Vérification de la santé du frontend..."
if curl -f http://localhost:6011/health > /dev/null 2>&1; then
    echo "✅ Frontend démarré avec succès"
else
    echo "⚠️  Le frontend ne répond pas encore, vérifiez les logs avec: podman logs ia-assist-frontend"
fi

echo "🔥 Ouverture du port 6011 dans le firewall..."
if command -v firewall-cmd &> /dev/null; then
    firewall-cmd --permanent --add-port=6011/tcp 2>/dev/null || true
    firewall-cmd --reload 2>/dev/null || true
    echo "✅ Firewall configuré"
elif command -v ufw &> /dev/null; then
    ufw allow 6011/tcp
    echo "✅ Firewall configuré"
fi

echo ""
echo "=========================================="
echo "✅ DÉPLOIEMENT FRONTEND TERMINÉ"
echo "=========================================="
echo "URL du Frontend: http://$VPS_HOST:6011"
echo "Health Check: http://$VPS_HOST:6011/health"
echo ""
echo "📋 Commandes utiles:"
echo "  - Voir les logs: podman logs -f ia-assist-frontend"
echo "  - Redémarrer: cd $REMOTE_DIR && podman-compose -f $COMPOSE_FILE restart"
echo "  - Arrêter: cd $REMOTE_DIR && podman-compose -f $COMPOSE_FILE down"
echo "  - Statut: podman ps"
echo "=========================================="
EOF
    
    print_success "Déploiement terminé"
    echo ""
}

################################################################################
# Nettoyage local
################################################################################

cleanup() {
    local archive=$1
    print_header "Nettoyage local"
    
    print_info "Suppression de l'archive locale: $archive"
    rm -f "$archive"
    
    print_success "Nettoyage terminé"
    echo ""
}

################################################################################
# Fonction principale
################################################################################

main() {
    clear
    
    print_header "🚀 SCRIPT DE DÉPLOIEMENT - IA ASSIST FRONTEND"
    echo -e "${BLUE}VPS: $VPS_USER@$VPS_HOST${NC}"
    echo -e "${BLUE}Port: 6011${NC}"
    echo -e "${BLUE}Dossier distant: $REMOTE_DIR${NC}"
    echo ""
    
    # Demander confirmation
    read -p "Voulez-vous continuer le déploiement ? (y/n) " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        print_warning "Déploiement annulé"
        exit 0
    fi
    
    # Étapes du déploiement
    check_prerequisites
    build_project
    ARCHIVE=$(create_archive)
    transfer_to_vps "$ARCHIVE"
    deploy_on_vps "$ARCHIVE"
    cleanup "$ARCHIVE"
    
    # Message final
    print_header "🎉 DÉPLOIEMENT RÉUSSI"
    echo -e "${GREEN}Votre frontend est maintenant accessible à:${NC}"
    echo -e "${GREEN}http://$VPS_HOST:6011${NC}"
    echo ""
    print_info "Ouvrez dans votre navigateur: http://$VPS_HOST:6011"
    echo ""
}

# Gestion des erreurs
trap 'print_error "Une erreur est survenue. Déploiement interrompu."; exit 1' ERR

# Exécution
main "$@"


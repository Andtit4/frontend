# 🔧 Déploiement Manuel - Étape par Étape

## ❌ Si le script automatique ne fonctionne pas

Utilisez cette méthode manuelle pour diagnostiquer et déployer.

## 📝 Méthode 1 : Rsync (Recommandé)

### Étape 1 : Tester la connexion SSH

```bash
ssh -o StrictHostKeyChecking=no root@72.60.124.186 "hostname"
```

✅ Doit afficher le hostname du VPS

### Étape 2 : Créer le dossier distant

```bash
ssh root@72.60.124.186 "mkdir -p /opt/ia-assist-frontend"
```

### Étape 3 : Synchroniser les fichiers avec rsync

```bash
cd /media/second/Projects/webs/Ia_assist_saas/frontend

rsync -avz --progress \
    --exclude='node_modules' \
    --exclude='dist' \
    --exclude='.git' \
    src public index.html \
    docker-compose.podman.yml \
    Dockerfile.prod \
    nginx.conf \
    package.json \
    package-lock.json \
    tsconfig.json \
    tsconfig.app.json \
    tsconfig.node.json \
    vite.config.ts \
    .env \
    root@72.60.124.186:/opt/ia-assist-frontend/
```

### Étape 4 : Builder et démarrer sur le VPS

```bash
ssh root@72.60.124.186
cd /opt/ia-assist-frontend

# Vérifier que les fichiers sont là
ls -la

# Builder avec Podman
podman-compose -f docker-compose.podman.yml build --no-cache

# Démarrer
podman-compose -f docker-compose.podman.yml up -d

# Voir les logs
podman logs -f ia-assist-frontend
```

### Étape 5 : Configurer le firewall

```bash
firewall-cmd --permanent --add-port=6011/tcp
firewall-cmd --reload
```

### Étape 6 : Tester

```bash
curl http://72.60.124.186:6011/health
```

Ou dans votre navigateur : **http://72.60.124.186:6011**

---

## 📝 Méthode 2 : SCP avec Archive

### Étape 1 : Créer l'archive localement

```bash
cd /media/second/Projects/webs/Ia_assist_saas/frontend

tar -czf frontend.tar.gz \
    --exclude=node_modules \
    --exclude=dist \
    --exclude=.git \
    src public index.html \
    docker-compose.podman.yml \
    Dockerfile.prod \
    nginx.conf \
    package.json \
    package-lock.json \
    tsconfig.json \
    tsconfig.app.json \
    tsconfig.node.json \
    vite.config.ts \
    .env
```

### Étape 2 : Transférer l'archive

```bash
# Option A : SCP standard
scp frontend.tar.gz root@72.60.124.186:/opt/

# Option B : SCP avec options permissives
scp -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null \
    frontend.tar.gz root@72.60.124.186:/opt/
```

### Étape 3 : Se connecter et extraire

```bash
ssh root@72.60.124.186

mkdir -p /opt/ia-assist-frontend
cd /opt/ia-assist-frontend
tar -xzf /opt/frontend.tar.gz
```

### Étape 4 : Builder et démarrer

```bash
# Vérifier Podman
podman --version

# Si Podman n'est pas installé
yum install -y podman podman-compose
# ou
dnf install -y podman podman-compose

# Builder
podman-compose -f docker-compose.podman.yml build --no-cache

# Démarrer
podman-compose -f docker-compose.podman.yml up -d

# Logs
podman logs -f ia-assist-frontend
```

---

## 📝 Méthode 3 : FTP/SFTP (Alternative)

Si SSH a des problèmes, utilisez un client FTP comme FileZilla :

1. **Connexion SFTP** :
   - Host : `72.60.124.186`
   - User : `root`
   - Port : `22`

2. **Transférer** tous les fichiers vers `/opt/ia-assist-frontend/`

3. **SSH** pour builder et démarrer (voir étapes précédentes)

---

## 🐛 Diagnostic des Problèmes

### Problème : "hostname contains invalid characters"

**Solution 1 : Utiliser rsync au lieu de scp**
```bash
./deploy-rsync.sh
```

**Solution 2 : Ajouter l'IP aux known_hosts**
```bash
ssh-keyscan -H 72.60.124.186 >> ~/.ssh/known_hosts
```

**Solution 3 : Désactiver la vérification**
```bash
echo "StrictHostKeyChecking no" >> ~/.ssh/config
```

### Problème : "Permission denied"

```bash
# Vérifier les permissions
ssh root@72.60.124.186 "ls -la /opt/"

# Changer les permissions si nécessaire
ssh root@72.60.124.186 "chmod 755 /opt/"
```

### Problème : "podman-compose: command not found"

```bash
ssh root@72.60.124.186

# Installer pip3
yum install -y python3-pip

# Installer podman-compose
pip3 install podman-compose

# Vérifier
podman-compose --version
```

### Problème : Le build Docker échoue

```bash
ssh root@72.60.124.186
cd /opt/ia-assist-frontend

# Voir les logs détaillés
podman-compose -f docker-compose.podman.yml build

# Builder sans cache
podman-compose -f docker-compose.podman.yml build --no-cache --progress=plain
```

### Problème : Le port 6011 est déjà utilisé

```bash
ssh root@72.60.124.186

# Voir qui utilise le port
netstat -tlnp | grep 6011
# ou
lsof -i :6011

# Tuer le processus si nécessaire
kill -9 <PID>
```

---

## 🔑 Configurer une Clé SSH (Pour éviter les mots de passe)

```bash
# Générer une clé SSH si vous n'en avez pas
ssh-keygen -t ed25519 -C "votre-email@example.com"

# Copier la clé sur le VPS
ssh-copy-id root@72.60.124.186

# Tester
ssh root@72.60.124.186 "hostname"
```

---

## ✅ Commandes de Vérification

### Sur votre machine locale

```bash
# Vérifier que .env existe et contient l'URL correcte
cat /media/second/Projects/webs/Ia_assist_saas/frontend/.env

# Vérifier les fichiers nécessaires
ls -la /media/second/Projects/webs/Ia_assist_saas/frontend/ | grep -E "(Dockerfile|nginx|docker-compose)"
```

### Sur le VPS

```bash
ssh root@72.60.124.186

# Vérifier Podman
podman --version
podman ps -a

# Vérifier les conteneurs
podman ps | grep frontend

# Vérifier les logs
podman logs ia-assist-frontend

# Vérifier le port
curl http://localhost:6011/health

# Vérifier le firewall
firewall-cmd --list-ports
```

---

## 🎯 Checklist Complète

- [ ] Connexion SSH fonctionne
- [ ] Fichier `.env` avec la bonne URL
- [ ] Podman installé sur le VPS
- [ ] Port 6011 disponible
- [ ] Fichiers transférés sur le VPS
- [ ] Build Docker réussi
- [ ] Conteneur démarré
- [ ] Firewall configuré
- [ ] Health check OK
- [ ] Frontend accessible dans le navigateur

---

## 🆘 Besoin d'Aide ?

### Option 1 : Utiliser le script rsync

```bash
cd /media/second/Projects/webs/Ia_assist_saas/frontend
./deploy-rsync.sh
```

### Option 2 : Déploiement 100% manuel

Suivez les étapes de la **Méthode 1** ci-dessus, une par une.

### Option 3 : Logs détaillés

```bash
ssh root@72.60.124.186
cd /opt/ia-assist-frontend
podman-compose -f docker-compose.podman.yml logs -f
```


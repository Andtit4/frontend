# 🚀 Guide de Déploiement Frontend - IA Assist SaaS

## 📋 Configuration Requise

- **VPS**: CloudLinux avec Podman
- **Port**: 6011
- **Backend API**: http://72.60.124.186:6010

## 🔧 Fichiers de Configuration

### 1. Fichier `.env`

Assurez-vous que votre fichier `.env` contient :

```env
VITE_API_URL=http://72.60.124.186:6010
```

### 2. Fichiers créés

- ✅ `Dockerfile.prod` - Image Docker de production
- ✅ `nginx.conf` - Configuration Nginx
- ✅ `docker-compose.podman.yml` - Orchestration Podman
- ✅ `deploy.sh` - Script de déploiement automatique

## 🚀 Déploiement

### Méthode 1 : Script Automatique (Recommandé)

```bash
cd /media/second/Projects/webs/Ia_assist_saas/frontend
./deploy.sh
```

Le script va :
1. ✅ Vérifier les prérequis
2. ✅ Builder le projet Vue.js
3. ✅ Créer une archive
4. ✅ Transférer sur le VPS
5. ✅ Construire l'image Docker
6. ✅ Démarrer les conteneurs Podman
7. ✅ Configurer le firewall

### Méthode 2 : Déploiement Manuel

#### Étape 1 : Build local

```bash
npm ci
npm run build
```

#### Étape 2 : Transférer les fichiers

```bash
scp -r dist/ root@72.60.124.186:/opt/ia-assist-frontend/
scp Dockerfile.prod root@72.60.124.186:/opt/ia-assist-frontend/
scp nginx.conf root@72.60.124.186:/opt/ia-assist-frontend/
scp docker-compose.podman.yml root@72.60.124.186:/opt/ia-assist-frontend/
```

#### Étape 3 : Déployer sur le VPS

```bash
ssh root@72.60.124.186
cd /opt/ia-assist-frontend
podman-compose -f docker-compose.podman.yml build
podman-compose -f docker-compose.podman.yml up -d
firewall-cmd --permanent --add-port=6011/tcp
firewall-cmd --reload
```

## 🔍 Vérification

### 1. Vérifier que le conteneur tourne

```bash
ssh root@72.60.124.186
podman ps | grep ia-assist-frontend
```

### 2. Tester l'accès

```bash
curl http://72.60.124.186:6011/health
```

### 3. Ouvrir dans le navigateur

```
http://72.60.124.186:6011
```

## 📊 Logs et Monitoring

### Voir les logs en temps réel

```bash
ssh root@72.60.124.186
podman logs -f ia-assist-frontend
```

### Voir les logs Nginx

```bash
ssh root@72.60.124.186
podman exec ia-assist-frontend cat /var/log/nginx/access.log
podman exec ia-assist-frontend cat /var/log/nginx/error.log
```

## 🔄 Commandes Utiles

### Redémarrer le frontend

```bash
ssh root@72.60.124.186
cd /opt/ia-assist-frontend
podman-compose -f docker-compose.podman.yml restart
```

### Arrêter le frontend

```bash
ssh root@72.60.124.186
cd /opt/ia-assist-frontend
podman-compose -f docker-compose.podman.yml down
```

### Reconstruire et redéployer

```bash
ssh root@72.60.124.186
cd /opt/ia-assist-frontend
podman-compose -f docker-compose.podman.yml down
podman-compose -f docker-compose.podman.yml build --no-cache
podman-compose -f docker-compose.podman.yml up -d
```

### Voir l'état des conteneurs

```bash
ssh root@72.60.124.186
podman ps -a
```

## 🔒 Sécurité

### Firewall

Le script ouvre automatiquement le port 6011. Pour vérifier :

```bash
ssh root@72.60.124.186
firewall-cmd --list-ports
```

### Headers de Sécurité

Nginx est configuré avec :
- `X-Frame-Options: SAMEORIGIN`
- `X-Content-Type-Options: nosniff`
- `X-XSS-Protection: 1; mode=block`

## 🐛 Dépannage

### Le frontend ne démarre pas

1. Vérifier les logs :
   ```bash
   podman logs ia-assist-frontend
   ```

2. Vérifier que le port est libre :
   ```bash
   netstat -tlnp | grep 6011
   ```

3. Vérifier la configuration Nginx :
   ```bash
   podman exec ia-assist-frontend nginx -t
   ```

### Erreur de connexion au backend

1. Vérifier que `VITE_API_URL` est correct dans `.env` **avant le build**
2. Rebuild le projet si vous avez changé `.env` :
   ```bash
   npm run build
   ```

### Le site affiche "502 Bad Gateway"

- Le backend n'est probablement pas démarré
- Vérifier : `curl http://72.60.124.186:6010/api/v1/health`

## 📦 Structure des Dossiers sur le VPS

```
/opt/ia-assist-frontend/
├── dist/                      # Fichiers buildés
├── Dockerfile.prod            # Image Docker
├── nginx.conf                 # Config Nginx
├── docker-compose.podman.yml  # Orchestration
└── package.json               # Métadonnées
```

## 🌐 URLs de l'Application

- **Frontend**: http://72.60.124.186:6011
- **Backend API**: http://72.60.124.186:6010
- **Health Check Frontend**: http://72.60.124.186:6011/health
- **Health Check Backend**: http://72.60.124.186:6010/api/v1/health

## 📝 Notes Importantes

1. **Build en local** : Le build se fait sur votre machine locale avant transfert
2. **Variables d'environnement** : Les variables `.env` sont injectées au moment du build
3. **Nginx** : Sert les fichiers statiques et gère le routing SPA
4. **Cache** : Les assets sont cachés pendant 1 an pour optimiser les performances

## 🎯 Checklist de Déploiement

- [ ] Fichier `.env` configuré avec la bonne URL du backend
- [ ] SSH fonctionnel vers le VPS
- [ ] Podman installé sur le VPS
- [ ] Port 6011 disponible
- [ ] Build local réussi
- [ ] Script `deploy.sh` exécutable
- [ ] Déploiement exécuté
- [ ] Health check OK
- [ ] Frontend accessible dans le navigateur
- [ ] Backend API accessible depuis le frontend

## 🆘 Support

En cas de problème :
1. Vérifier les logs : `podman logs ia-assist-frontend`
2. Tester le health check : `curl http://72.60.124.186:6011/health`
3. Vérifier le firewall : `firewall-cmd --list-ports`
4. Vérifier Nginx : `podman exec ia-assist-frontend nginx -t`








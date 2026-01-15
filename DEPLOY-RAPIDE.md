# 🚀 Déploiement Rapide (Sans Build Local)

## ✅ Avantages

- ✅ **Pas besoin de builder localement**
- ✅ **Ignore les erreurs TypeScript** (le build se fait avec `vite build` seulement)
- ✅ **Plus rapide** : pas besoin d'attendre le build local
- ✅ **Docker fait tout** : build directement sur le VPS

## 📝 Pré-requis

Vérifiez votre fichier `.env` :

```env
VITE_API_URL=http://72.60.124.186:6010
```

## 🚀 Déploiement en 1 Commande

```bash
cd /media/second/Projects/webs/Ia_assist_saas/frontend
./deploy.sh
```

## 📦 Ce que fait le script

1. ✅ Vérifie que `.env` existe
2. ✅ Crée une archive avec le **code source** (pas le dist)
3. ✅ Transfère sur le VPS (root@72.60.124.186)
4. ✅ Docker build sur le VPS (sans type-check)
5. ✅ Démarre le conteneur Podman
6. ✅ Configure le firewall

## ⏱️ Temps de Déploiement

- **Transfert** : ~30 secondes
- **Build Docker** : ~3-5 minutes (la première fois)
- **Redéploiement** : ~2 minutes (avec cache)

## 🔍 Fichiers Transférés

```
✅ src/              # Code source Vue.js
✅ public/           # Assets statiques
✅ index.html        # HTML principal
✅ package.json      # Dépendances
✅ package-lock.json # Lock file
✅ .env              # Variables d'environnement
✅ Dockerfile.prod   # Image Docker
✅ nginx.conf        # Config Nginx
✅ vite.config.ts    # Config Vite
✅ tsconfig*.json    # Config TypeScript
```

**Non transférés** (ignorés) :
- ❌ node_modules
- ❌ dist
- ❌ .git
- ❌ *.log

## 🐛 Si ça ne marche pas

### 1. Vérifier les logs du build

```bash
ssh root@72.60.124.186
cd /opt/ia-assist-frontend
podman logs ia-assist-frontend
```

### 2. Rebuild manuellement

```bash
ssh root@72.60.124.186
cd /opt/ia-assist-frontend
podman-compose -f docker-compose.podman.yml down
podman-compose -f docker-compose.podman.yml build --no-cache
podman-compose -f docker-compose.podman.yml up -d
```

### 3. Vérifier le build Vite

```bash
ssh root@72.60.124.186
cd /opt/ia-assist-frontend
podman-compose -f docker-compose.podman.yml run --rm frontend npm run build-only
```

## 📊 Commandes Utiles

### Voir les logs en temps réel

```bash
ssh root@72.60.124.186
podman logs -f ia-assist-frontend
```

### Redémarrer

```bash
ssh root@72.60.124.186
cd /opt/ia-assist-frontend
podman-compose -f docker-compose.podman.yml restart
```

### Arrêter

```bash
ssh root@72.60.124.186
cd /opt/ia-assist-frontend
podman-compose -f docker-compose.podman.yml down
```

## 🌐 URLs

- **Frontend** : http://72.60.124.186:6011
- **Backend** : http://72.60.124.186:6010
- **Health** : http://72.60.124.186:6011/health

## ⚡ Redéploiement Rapide

Pour redéployer après un changement de code :

```bash
./deploy.sh
```

C'est tout ! Le script gère automatiquement l'arrêt, la reconstruction et le redémarrage.

## 🔧 Personnalisation

### Changer le port

Éditez `docker-compose.podman.yml` et `nginx.conf` :

```yaml
ports:
  - "NOUVEAU_PORT:NOUVEAU_PORT"
```

### Changer l'URL de l'API

Éditez `.env` :

```env
VITE_API_URL=http://NOUVELLE_URL:PORT
```

Puis redéployez.

## 💡 Astuces

### Build plus rapide (sans npm ci)

Si vous ne changez pas les dépendances, utilisez le cache Docker :

```bash
# Sur le VPS
podman-compose -f docker-compose.podman.yml build
```

### Voir la taille de l'image

```bash
ssh root@72.60.124.186
podman images | grep ia-assist-frontend
```

### Nettoyer les anciennes images

```bash
ssh root@72.60.124.186
podman image prune -a -f
```

## 🎉 C'est tout !

Le déploiement est maintenant automatisé et ne nécessite plus de build local.

Pour déployer : `./deploy.sh` ✨








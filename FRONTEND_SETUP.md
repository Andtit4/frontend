# 🎨 Frontend Setup - AI Assistant SaaS

## 📋 Installation des Dépendances Manquantes

Le frontend nécessite quelques dépendances supplémentaires pour fonctionner avec le backend.

### 1. Installer Pinia (State Management)

```bash
cd frontend
npm install pinia
```

### 2. Installer Axios (HTTP Client)

```bash
npm install axios
```

### 3. Installer Vuetify 3 (UI Components) - OPTIONNEL

**Option A : Avec Vuetify (Recommandé)**

```bash
npm install vuetify@^3.5.0 @mdi/font
```

**Option B : Garder TailwindCSS (déjà installé)**

Si vous préférez garder TailwindCSS, vous pouvez adapter les composants que j'ai créés.

---

## 🔧 Configuration

### 1. Créer le fichier `.env`

```bash
cd frontend
```

Créer un fichier `.env` :

```env
VITE_API_URL=http://localhost:5000
VITE_API_VERSION=v1
VITE_APP_NAME=AI Assistant SaaS
```

### 2. Mettre à jour `main.ts`

Remplacer le contenu de `src/main.ts` :

```typescript
import './assets/main.css'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

// Créer l'application
const app = createApp(App)

// Ajouter Pinia pour la gestion d'état
const pinia = createPinia()
app.use(pinia)

// Ajouter le router
app.use(router)

// Option : Ajouter Vuetify si installé
// import 'vuetify/styles'
// import { createVuetify } from 'vuetify'
// import * as components from 'vuetify/components'
// import * as directives from 'vuetify/directives'
// import '@mdi/font/css/materialdesignicons.css'
//
// const vuetify = createVuetify({
//   components,
//   directives,
// })
// app.use(vuetify)

// Monter l'application
app.mount('#app')
```

### 3. Mettre à jour `App.vue`

Remplacer le contenu de `src/App.vue` :

```vue
<template>
  <div id="app">
    <router-view />
  </div>
</template>

<script setup lang="ts">
// App principal
</script>

<style>
#app {
  min-height: 100vh;
}
</style>
```

---

## 🚀 Démarrage

### 1. Installer toutes les dépendances

```bash
npm install
```

### 2. Démarrer le serveur de développement

```bash
npm run dev
```

Le frontend démarre sur **http://localhost:5173**

---

## 📁 Structure Créée

```
frontend/src/
├── api/                      # Clients API
│   ├── client.ts            # Client Axios configuré
│   ├── auth.api.ts          # API d'authentification
│   ├── assistants.api.ts    # API des assistants
│   └── index.ts
├── config/
│   └── api.ts               # Configuration API
├── stores/                   # Stores Pinia
│   ├── auth.ts              # Store authentification
│   └── assistants.ts        # Store assistants
├── views/
│   ├── Auth/
│   │   ├── LoginView.vue    # Page de connexion
│   │   └── RegisterView.vue # Page d'inscription
│   ├── Dashboard/
│   │   └── DashboardView.vue # Dashboard principal
│   └── Assistant/
│       └── AssistantFormView.vue # Formulaire assistant
├── components/
│   └── AssistantCard.vue    # Carte d'assistant
└── router/
    └── index.ts             # Router configuré
```

---

## 🎯 Fonctionnalités Implémentées

### ✅ Authentification

- ✅ Page de connexion (`/login`)
- ✅ Page d'inscription (`/register`)
- ✅ Gestion JWT avec cookies HttpOnly
- ✅ Guards de navigation (routes protégées)
- ✅ Store Pinia pour l'auth

### ✅ Dashboard

- ✅ Vue d'ensemble (`/dashboard`)
- ✅ Statistiques des assistants
- ✅ Liste des assistants
- ✅ Actions rapides (éditer, supprimer, code embed)

### ✅ Gestion des Assistants

- ✅ Créer un assistant (`/assistants/new`)
- ✅ Modifier un assistant (`/assistants/:id/edit`)
- ✅ Configuration complète (nom, domaine, couleurs, messages)
- ✅ Aperçu en temps réel
- ✅ Génération du code embed

### ✅ API Client

- ✅ Client Axios configuré avec intercepteurs
- ✅ Gestion automatique des erreurs 401/403/500
- ✅ Support des cookies (withCredentials)
- ✅ Types TypeScript complets

---

## 🔄 Intégration Backend

### Routes API Configurées

| Frontend Route | Backend Endpoint | Méthode |
|----------------|------------------|---------|
| Login | `POST /api/v1/auth/login` | POST |
| Register | `POST /api/v1/auth/register` | POST |
| Get User | `GET /api/v1/auth/me` | GET |
| List Assistants | `GET /api/v1/assistants` | GET |
| Create Assistant | `POST /api/v1/assistants` | POST |
| Update Assistant | `PUT /api/v1/assistants/:id` | PUT |
| Delete Assistant | `DELETE /api/v1/assistants/:id` | DELETE |
| Get Embed Code | `GET /api/v1/assistants/:id/embed` | GET |

### Configuration CORS

Le backend doit autoriser le frontend :

```env
# Dans backend/.env
CORS_ORIGIN=http://localhost:5173
```

---

## 🧪 Tester l'Intégration

### 1. Démarrer le backend

```bash
cd backend
npm run dev
```

Backend sur **http://localhost:5000**

### 2. Démarrer le frontend

```bash
cd frontend
npm run dev
```

Frontend sur **http://localhost:5173**

### 3. Tester le flux complet

1. Ouvrir **http://localhost:5173**
2. Cliquer sur "S'inscrire"
3. Créer un compte (société + utilisateur)
4. Vous serez redirigé vers `/dashboard`
5. Cliquer sur "Créer un assistant"
6. Remplir le formulaire et créer
7. Voir l'assistant dans le dashboard

---

## 🎨 Personnalisation UI

### Option 1 : Vuetify (Recommandé)

Les composants sont créés avec Vuetify pour une UI moderne et professionnelle.

**Avantages** :
- ✅ Components prêts à l'emploi
- ✅ Design Material
- ✅ Responsive natif
- ✅ Dark mode support

### Option 2 : TailwindCSS (Déjà installé)

Vous pouvez adapter les composants pour utiliser TailwindCSS.

**Exemple** : Remplacer `<v-btn>` par :

```vue
<button class="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
  Mon bouton
</button>
```

---

## 🐛 Dépannage

### Erreur : Cannot find module 'pinia'

```bash
npm install pinia
```

### Erreur : Cannot find module 'axios'

```bash
npm install axios
```

### Erreur CORS

Vérifier que le backend autorise `http://localhost:5173` :

```env
# backend/.env
CORS_ORIGIN=http://localhost:5173
```

### Erreur 401 sur /auth/me

Normal si vous n'êtes pas connecté. Connectez-vous d'abord.

---

## 📚 Documentation des Stores

### Auth Store

```typescript
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

// State
authStore.user                // Utilisateur connecté
authStore.isAuthenticated     // Boolean
authStore.loading             // Boolean
authStore.error               // String | null

// Actions
await authStore.login({ email, password })
await authStore.register(data)
await authStore.logout()
await authStore.fetchCurrentUser()
```

### Assistants Store

```typescript
import { useAssistantsStore } from '@/stores/assistants'

const assistantsStore = useAssistantsStore()

// State
assistantsStore.assistants        // Assistant[]
assistantsStore.currentAssistant  // Assistant | null
assistantsStore.loading           // Boolean

// Actions
await assistantsStore.fetchAssistants()
await assistantsStore.createAssistant(data)
await assistantsStore.updateAssistant(id, data)
await assistantsStore.deleteAssistant(id)
const code = await assistantsStore.getEmbedCode(id)
```

---

## 🎉 Frontend Prêt !

Une fois Pinia et Axios installés, le frontend est opérationnel et intégré avec le backend ! 🚀

**Prochaines étapes** :
1. ✅ Installer les dépendances : `npm install pinia axios`
2. ✅ Mettre à jour `main.ts` pour ajouter Pinia
3. ✅ Créer le fichier `.env`
4. ✅ Démarrer : `npm run dev`
5. ⏳ Tester l'intégration complète

---

**Questions ?** Consultez la documentation ou créez une issue.














import './assets/main.css'
import 'leaflet/dist/leaflet.css'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

// Créer l'application Vue
const app = createApp(App)

// Ajouter Pinia pour la gestion d'état
const pinia = createPinia()
app.use(pinia)

// Ajouter Vue Router
app.use(router)

// Monter l'application
app.mount('#app')


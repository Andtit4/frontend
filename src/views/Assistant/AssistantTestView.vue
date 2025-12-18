<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 py-8">
    <div class="max-w-4xl mx-auto px-4">
      <!-- Header -->
      <div class="bg-white rounded-2xl shadow-2xl p-8 mb-6">
        <button
          @click="$router.back()"
          class="text-blue-600 hover:text-blue-700 flex items-center gap-2 mb-4"
        >
          ← Retour
        </button>
        
        <div class="text-center">
          <h1 class="text-4xl font-bold text-gray-900 mb-2">Test de votre Assistant</h1>
          <p class="text-gray-600 text-lg">{{ assistant?.name || 'Chargement...' }}</p>
        </div>

        <div v-if="!assistant?.isPublished" class="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p class="text-yellow-800 text-sm">
            <strong>Assistant non publié</strong> - Publiez votre assistant depuis la page d'intégration pour qu'il soit accessible.
          </p>
        </div>
      </div>

      <!-- Demo Content -->
      <div class="bg-white rounded-2xl shadow-2xl p-8">
        <h2 class="text-2xl font-bold text-gray-900 mb-4">Testez votre assistant en direct</h2>
        <p class="text-gray-600 mb-6">
          Cliquez sur le bouton bleu en bas à droite pour démarrer une conversation avec votre assistant IA. 👉
        </p>

        <!-- Features -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div class="border border-gray-200 rounded-lg p-4">
            <div class="text-2xl mb-2">⚡</div>
            <h3 class="font-semibold text-gray-900 mb-1">Réponses Rapides</h3>
            <p class="text-sm text-gray-600">Propulsé par Groq AI (Llama 3.3)</p>
          </div>

          <div class="border border-gray-200 rounded-lg p-4">
            <div class="text-2xl mb-2">🎨</div>
            <h3 class="font-semibold text-gray-900 mb-1">Personnalisé</h3>
            <p class="text-sm text-gray-600">Couleurs et messages adaptés</p>
          </div>

          <div class="border border-gray-200 rounded-lg p-4">
            <div class="text-2xl font-bold text-indigo-600 mb-2">CHAT</div>
            <h3 class="font-semibold text-gray-900 mb-1">Conversation Fluide</h3>
            <p class="text-sm text-gray-600">Historique des messages</p>
          </div>

          <div class="border border-gray-200 rounded-lg p-4">
            <div class="text-2xl mb-2">📱</div>
            <h3 class="font-semibold text-gray-900 mb-1">Responsive</h3>
            <p class="text-sm text-gray-600">Fonctionne sur tous les appareils</p>
          </div>
        </div>

        <!-- Instructions -->
        <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 class="font-semibold text-blue-900 mb-2">💡 Comment ça marche ?</h3>
          <ol class="text-sm text-blue-800 space-y-1 ml-4 list-decimal">
            <li>Cliquez sur le bouton rond en bas à droite</li>
            <li>Le chat s'ouvre avec le message de bienvenue</li>
            <li>Tapez votre message et appuyez sur Entrée</li>
            <li>L'IA vous répond en quelques secondes</li>
          </ol>
        </div>

        <!-- Demo Placeholder -->
        <div class="mt-8 border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
          <svg class="w-24 h-24 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
          </svg>
          <p class="text-gray-500 text-lg">Le widget apparaîtra ici ➡</p>
          <p class="text-gray-400 text-sm mt-2">(en bas à droite de votre écran)</p>
        </div>
      </div>

      <!-- Back to Integration -->
      <div class="text-center mt-6">
        <button
          @click="$router.push(`/assistants/${assistantId}/integration`)"
          class="bg-white hover:bg-gray-100 text-gray-700 font-semibold px-6 py-3 rounded-lg shadow-lg transition"
        >
          📝 Voir le code d'intégration
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
import { apiClient } from '@/api/client';
import { API_CONFIG } from '@/config/api';

const route = useRoute();
const assistantId = route.params.id as string;

const assistant = ref<any>(null);
const apiKey = ref<string>('');

async function loadAssistant() {
  try {
    const response = await apiClient.get(`/assistants/${assistantId}`);
    
    if (response.success && response.data) {
      assistant.value = response.data.assistant;

      // Charger l'API Key si publié
      if (assistant.value.isPublished) {
        await loadApiKey();
        loadWidget();
      }
    }
  } catch (err) {
    console.error('Erreur:', err);
  }
}

async function loadApiKey() {
  try {
    const response = await apiClient.get(`/assistants/${assistantId}/apikey`);
    if (response.success && response.data) {
      apiKey.value = response.data.apiKey;
    }
  } catch (err) {
    console.error('Erreur lors du chargement de l\'API Key:', err);
  }
}

function loadWidget() {
  if (!apiKey.value || !assistant.value) return;

  // Configuration du widget
  (window as any).AIAssistantConfig = {
    apiKey: apiKey.value,
    apiUrl: API_CONFIG.baseURL,
    config: assistant.value.config
  };

  // Charger le script du widget
  const script = document.createElement('script');
  script.src = '/widget/ai-assistant-widget.js'; // Vous devrez copier le widget dans public/
  script.async = true;
  document.body.appendChild(script);
}

onMounted(() => {
  loadAssistant();
});

onUnmounted(() => {
  // Nettoyer le widget
  const widgetElement = document.querySelector('.ai-assistant-widget');
  if (widgetElement) {
    widgetElement.remove();
  }
});
</script>


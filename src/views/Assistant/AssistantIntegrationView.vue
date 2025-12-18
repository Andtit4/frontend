<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-5xl mx-auto px-4">
      <!-- Header -->
      <div class="mb-8">
        <button
          @click="$router.back()"
          class="text-blue-600 hover:text-blue-700 flex items-center gap-2 mb-4"
        >
          ← Retour
        </button>
        <h1 class="text-3xl font-bold text-gray-900">Intégration de l'assistant</h1>
        <p class="text-gray-600 mt-2">{{ assistant?.name || 'Chargement...' }}</p>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="flex justify-center items-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        {{ error }}
      </div>

      <!-- Integration Content -->
      <div v-else-if="assistant" class="space-y-6">
        <!-- Status Badge -->
        <div class="bg-white rounded-lg shadow-sm p-6">
          <div class="flex items-center justify-between">
            <div>
              <h2 class="text-xl font-semibold text-gray-900">Statut de publication</h2>
              <p class="text-gray-600 mt-1">L'assistant doit être publié pour l'intégrer</p>
            </div>
            <div>
              <span
                v-if="assistant.isPublished"
                class="inline-flex items-center px-4 py-2 bg-green-100 text-green-800 rounded-full font-medium"
              >
                Publié
              </span>
              <span
                v-else
                class="inline-flex items-center px-4 py-2 bg-yellow-100 text-yellow-800 rounded-full font-medium"
              >
                ⚠ Non publié
              </span>
            </div>
          </div>

          <div v-if="!assistant.isPublished" class="mt-4">
            <p class="text-sm text-gray-600 mb-3">
              Publiez votre assistant pour obtenir le code d'intégration
            </p>
            <button
              @click="publishAssistant"
              :disabled="publishing"
              class="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition disabled:opacity-50"
            >
              {{ publishing ? 'Publication...' : 'Publier maintenant' }}
            </button>
          </div>

        </div>

        <div v-if="assistant.isPublished" class="space-y-6">
          <!-- Lien Direct Section - LE PLUS SIMPLE -->
          <div class="bg-gradient-to-r from-green-500 to-emerald-600 rounded-lg shadow-lg p-6 text-white">
            <h2 class="text-2xl font-semibold mb-2">Méthode Recommandée : Lien Direct</h2>
            <p class="mb-4 opacity-90">
              Partagez ce lien pour que vos visiteurs discutent avec votre assistant, sans rien installer !
            </p>
            
            <div class="flex items-center gap-3 bg-white/20 backdrop-blur p-4 rounded-lg border border-white/30">
              <code class="flex-1 text-sm font-mono text-white font-semibold break-all">
                {{ directLink }}
              </code>
              <button
                @click="copyDirectLink"
                class="bg-white text-green-600 px-4 py-2 rounded-lg transition text-sm font-medium hover:bg-green-50 flex-shrink-0"
              >
                {{ directLinkCopied ? 'Copié' : 'Copier' }}
              </button>
            </div>

            <div class="mt-4 flex gap-3">
              <a
                :href="directLink"
                target="_blank"
                class="bg-white text-green-600 px-6 py-3 rounded-lg font-semibold hover:bg-green-50 transition inline-flex items-center gap-2"
              >
                Ouvrir le lien
              </a>
              <button
                @click="testInDashboard"
                class="bg-white/20 backdrop-blur text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/30 transition border border-white/30"
              >
                🧪 Tester dans le dashboard
              </button>
            </div>

            <div class="mt-4 bg-white/10 backdrop-blur border border-white/20 rounded-lg p-3">
              <p class="text-sm opacity-90">
                💡 <strong>Utilisations :</strong> 
                Ajoutez ce lien dans vos emails, réseaux sociaux, QR codes, ou créez un bouton "Chat avec nous" sur votre site qui ouvre ce lien.
              </p>
            </div>
          </div>

          <!-- API Key Section -->
          <div class="bg-white rounded-lg shadow-sm p-6">
            <h2 class="text-xl font-semibold text-gray-900 mb-4">🔑 API Key</h2>
            <p class="text-gray-600 mb-4">
              Clé API pour authentifier les requêtes du widget
            </p>
            
            <div class="flex items-center gap-3 bg-gray-50 p-4 rounded-lg border border-gray-200">
              <code class="flex-1 text-sm font-mono text-gray-800">
                {{ apiKey || 'Chargement...' }}
              </code>
              <button
                @click="copyApiKey"
                class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition text-sm font-medium"
              >
                {{ apiKeyCopied ? 'Copié' : 'Copier' }}
              </button>
            </div>

            <div class="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p class="text-sm text-yellow-800">
                <strong>Important :</strong> Gardez cette clé confidentielle. Ne la partagez pas publiquement.
              </p>
            </div>
          </div>

          <!-- Widget Embed Code Section -->
          <div class="bg-white rounded-lg shadow-sm p-6">
            <h2 class="text-xl font-semibold text-gray-900 mb-4">📝 Code d'intégration Widget</h2>
            <p class="text-gray-600 mb-4">
              Copiez ce code et collez-le avant la balise <code class="bg-gray-100 px-2 py-1 rounded">&lt;/body&gt;</code> de votre site web
            </p>
            
            <div class="relative bg-gray-900 rounded-lg overflow-hidden">
              <div class="absolute top-3 right-3 z-10">
                <button
                  @click="copyEmbedCode"
                  class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded text-sm font-medium transition"
                >
                  {{ embedCopied ? 'Copié' : 'Copier' }}
                </button>
              </div>
              <pre class="p-6 overflow-x-auto text-sm text-gray-100"><code>{{ embedCode || 'Chargement...' }}</code></pre>
            </div>
          </div>

          <!-- API REST Documentation -->
          <div class="bg-white rounded-lg shadow-sm p-6">
            <h2 class="text-xl font-semibold text-gray-900 mb-4">🔌 Intégration API REST</h2>
            <p class="text-gray-600 mb-4">
              Utilisez ces endpoints pour créer votre propre interface de chat
            </p>

            <div class="space-y-4">
              <!-- Base URL -->
              <div>
                <h3 class="text-sm font-semibold text-gray-700 mb-2">URL de base</h3>
                <code class="block bg-gray-50 p-3 rounded border border-gray-200 text-sm">
                  {{ apiBaseUrl }}/api/v1/widget
                </code>
              </div>

              <!-- Headers Required -->
              <div>
                <h3 class="text-sm font-semibold text-gray-700 mb-2">Header requis</h3>
                <code class="block bg-gray-50 p-3 rounded border border-gray-200 text-sm">
                  x-api-key: {{ apiKey || 'VOTRE_API_KEY' }}
                </code>
              </div>

              <!-- Endpoints -->
              <div>
                <h3 class="text-sm font-semibold text-gray-700 mb-3">Endpoints disponibles</h3>
                <div class="space-y-3">
                  <div class="border border-gray-200 rounded-lg p-4">
                    <div class="flex items-center gap-2 mb-2">
                      <span class="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-bold">POST</span>
                      <code class="text-sm font-mono">/init</code>
                    </div>
                    <p class="text-sm text-gray-600">Initialiser une conversation</p>
                  </div>

                  <div class="border border-gray-200 rounded-lg p-4">
                    <div class="flex items-center gap-2 mb-2">
                      <span class="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-bold">POST</span>
                      <code class="text-sm font-mono">/message</code>
                    </div>
                    <p class="text-sm text-gray-600">Envoyer un message</p>
                    <pre class="text-xs bg-gray-50 p-2 rounded mt-2 text-gray-700">{ "conversationId": "...", "message": "Bonjour" }</pre>
                  </div>

                  <div class="border border-gray-200 rounded-lg p-4">
                    <div class="flex items-center gap-2 mb-2">
                      <span class="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-bold">POST</span>
                      <code class="text-sm font-mono">/message/stream</code>
                    </div>
                    <p class="text-sm text-gray-600">Envoyer un message avec streaming (SSE)</p>
                  </div>

                  <div class="border border-gray-200 rounded-lg p-4">
                    <div class="flex items-center gap-2 mb-2">
                      <span class="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-bold">GET</span>
                      <code class="text-sm font-mono">/config</code>
                    </div>
                    <p class="text-sm text-gray-600">Récupérer la configuration de l'assistant</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Test Integration -->
          <div class="bg-white rounded-lg shadow-sm p-6">
            <h2 class="text-xl font-semibold text-gray-900 mb-4">🧪 Tester l'intégration</h2>
            <p class="text-gray-600 mb-4">
              Créez un fichier HTML simple pour tester votre widget
            </p>
            
            <div class="bg-gray-900 rounded-lg overflow-hidden">
              <pre class="p-6 overflow-x-auto text-sm text-gray-100"><code>&lt;!DOCTYPE html&gt;
&lt;html lang="fr"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;title&gt;Test AI Assistant&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;h1&gt;Ma Page de Test&lt;/h1&gt;
  &lt;p&gt;Le widget apparaîtra en bas à droite&lt;/p&gt;

  &lt;!-- Votre code d'intégration ici --&gt;
{{ embedCode }}
&lt;/body&gt;
&lt;/html&gt;</code></pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute } from 'vue-router';
import { apiClient } from '@/api/client';
import { API_CONFIG } from '@/config/api';

const route = useRoute();
const assistantId = route.params.id as string;

const assistant = ref<any>(null);
const loading = ref(true);
const error = ref<string | null>(null);
const apiKey = ref<string>('');
const embedCode = ref<string>('');
const publishing = ref(false);
const apiKeyCopied = ref(false);
const embedCopied = ref(false);
const directLinkCopied = ref(false);

const apiBaseUrl = computed(() => `${API_CONFIG.baseURL}`);
const directLink = computed(() => `${API_CONFIG.baseURL}/api/v1/w/${assistantId}`);

async function loadAssistant() {
  try {
    loading.value = true;
    error.value = null;

    const response = await apiClient.get(`/assistants/${assistantId}`);
    
    if (response.success && response.data) {
      assistant.value = response.data.assistant;

      // Si publié, charger l'API Key et le code embed
      if (assistant.value.isPublished) {
        await loadApiKey();
        await loadEmbedCode();
      }
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Erreur lors du chargement';
  } finally {
    loading.value = false;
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

async function loadEmbedCode() {
  try {
    const response = await apiClient.get(`/assistants/${assistantId}/embed`);
    if (response.success && response.data) {
      embedCode.value = response.data.embedCode;
    }
  } catch (err) {
    console.error('Erreur lors du chargement du code embed:', err);
  }
}

async function publishAssistant() {
  try {
    publishing.value = true;
    
    const response = await apiClient.put(`/assistants/${assistantId}`, {
      isPublished: true
    });

    if (response.success) {
      assistant.value.isPublished = true;
      await loadApiKey();
      await loadEmbedCode();
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Erreur lors de la publication';
  } finally {
    publishing.value = false;
  }
}

async function copyApiKey() {
  try {
    await navigator.clipboard.writeText(apiKey.value);
    apiKeyCopied.value = true;
    setTimeout(() => {
      apiKeyCopied.value = false;
    }, 2000);
  } catch (err) {
    console.error('Erreur lors de la copie:', err);
  }
}

async function copyEmbedCode() {
  try {
    await navigator.clipboard.writeText(embedCode.value);
    embedCopied.value = true;
    setTimeout(() => {
      embedCopied.value = false;
    }, 2000);
  } catch (err) {
    console.error('Erreur lors de la copie:', err);
  }
}

async function copyDirectLink() {
  try {
    await navigator.clipboard.writeText(directLink.value);
    directLinkCopied.value = true;
    setTimeout(() => {
      directLinkCopied.value = false;
    }, 2000);
  } catch (err) {
    console.error('Erreur lors de la copie:', err);
  }
}

function testInDashboard() {
  window.open(directLink.value, '_blank');
}

onMounted(() => {
  loadAssistant();
});
</script>


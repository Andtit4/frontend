<template>
  <ModernLayout
    page-title="Intégration de l'assistant"
    :page-subtitle="assistant?.name || 'Chargement...'"
    show-back-button
  >
    <div class="space-y-8">
      <!-- Loading State -->
      <div v-if="loading" class="text-center py-20">
        <div class="inline-block animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-[#9c1ffb]"></div>
        <p class="text-gray-600 mt-6 font-medium text-lg">Chargement...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="bg-red-50 border-2 border-red-200 rounded-2xl p-6">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
            <svg class="w-6 h-6 text-red-600" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
            </svg>
          </div>
          <p class="text-red-900 font-bold">{{ error }}</p>
        </div>
      </div>

      <!-- Integration Content -->
      <div v-else-if="assistant" class="space-y-8">
        <!-- Status Card -->
        <div class="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div :class="assistant.isPublished ? 'bg-gradient-to-r from-green-500 to-emerald-600' : 'bg-gradient-to-r from-yellow-500 to-orange-600'" class="p-8">
            <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <h2 class="text-3xl font-bold text-white mb-2">
                  {{ assistant.isPublished ? '✅ Assistant publié' : '⚠️ Assistant non publié' }}
                </h2>
                <p class="text-white/90">
                  {{ assistant.isPublished ? 'Votre assistant est prêt à être intégré' : 'Publiez votre assistant pour obtenir le code d\'intégration' }}
                </p>
              </div>
              <div>
                <span
                  v-if="assistant.isPublished"
                  class="inline-flex items-center px-6 py-3 bg-white text-green-600 rounded-xl font-bold shadow-lg text-lg"
                >
                  🟢 Publié
                </span>
                <button
                  v-else
                  @click="publishAssistant"
                  :disabled="publishing"
                  class="bg-white hover:bg-gray-100 text-orange-600 font-bold px-8 py-4 rounded-xl transition disabled:opacity-50 shadow-lg hover:scale-105"
                >
                  {{ publishing ? '⏳ Publication...' : '🚀 Publier maintenant' }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div v-if="assistant.isPublished" class="space-y-8">
          <!-- Lien Direct Section - LE PLUS SIMPLE -->
          <div class="bg-gradient-to-br from-green-500 via-emerald-600 to-teal-600 rounded-2xl shadow-2xl p-8 text-white overflow-hidden relative">
            <div class="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
            <div class="relative z-10">
              <div class="flex items-center gap-4 mb-6">
                <div class="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur">
                  <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"></path>
                  </svg>
                </div>
                <div>
                  <h2 class="text-3xl font-bold mb-1">🌟 Méthode Recommandée : Lien Direct</h2>
                  <p class="text-white/90 text-lg">
                    Partagez ce lien pour que vos visiteurs discutent avec votre assistant !
                  </p>
                </div>
              </div>
              
              <div class="bg-white/25 backdrop-blur-xl p-6 rounded-2xl border-2 border-white/40 shadow-2xl">
                <code class="block text-base font-mono text-white font-bold break-all mb-4">
                  {{ directLink }}
                </code>
                <button
                  @click="copyDirectLink"
                  class="w-full bg-white text-green-600 px-6 py-4 rounded-xl transition text-lg font-bold hover:bg-green-50 shadow-xl hover:scale-105"
                >
                  {{ directLinkCopied ? '✅ Copié !' : '📋 Copier le lien' }}
                </button>
              </div>

              <div class="mt-6 flex flex-col md:flex-row gap-4">
                <a
                  :href="directLink"
                  target="_blank"
                  class="flex-1 bg-white text-green-600 px-8 py-4 rounded-xl font-bold hover:bg-green-50 transition inline-flex items-center justify-center gap-3 shadow-xl hover:scale-105 text-lg"
                >
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                  </svg>
                  Ouvrir le lien
                </a>
                <button
                  @click="testInDashboard"
                  class="flex-1 bg-white/20 backdrop-blur-xl text-white px-8 py-4 rounded-xl font-bold hover:bg-white/30 transition border-2 border-white/40 shadow-xl hover:scale-105 text-lg"
                >
                  🧪 Tester dans le dashboard
                </button>
              </div>

              <div class="mt-6 bg-white/15 backdrop-blur-xl border-2 border-white/30 rounded-2xl p-6">
                <h4 class="text-xl font-bold mb-3 flex items-center gap-2">
                  <span>💡</span>
                  <span>Utilisations recommandées</span>
                </h4>
                <ul class="space-y-2 text-white/90">
                  <li class="flex items-start gap-2">
                    <span>✉️</span>
                    <span>Ajoutez dans vos emails et newsletters</span>
                  </li>
                  <li class="flex items-start gap-2">
                    <span>📱</span>
                    <span>Partagez sur les réseaux sociaux</span>
                  </li>
                  <li class="flex items-start gap-2">
                    <span>📱</span>
                    <span>Créez un QR code pour vos supports physiques</span>
                  </li>
                  <li class="flex items-start gap-2">
                    <span>🔘</span>
                    <span>Bouton "Chat avec nous" qui ouvre ce lien</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <!-- API Key Section -->
          <div class="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div class="bg-gradient-to-r from-[#9c1ffb] to-purple-600 p-6">
              <h2 class="text-2xl font-bold text-white flex items-center gap-3">
                <span class="text-3xl">🔑</span>
                <span>Clé API</span>
              </h2>
              <p class="text-purple-100 mt-2">
                Authentifiez les requêtes de votre widget
              </p>
            </div>
            <div class="p-8">
              <div class="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-2xl border-2 border-purple-200 mb-6">
                <code class="block text-base font-mono text-gray-900 break-all font-bold mb-4">
                  {{ apiKey || 'Chargement...' }}
                </code>
                <button
                  @click="copyApiKey"
                  class="w-full bg-gradient-to-r from-[#9c1ffb] to-purple-600 hover:from-[#8a1ae0] hover:to-purple-700 text-white px-6 py-4 rounded-xl transition text-lg font-bold shadow-lg hover:scale-105"
                >
                  {{ apiKeyCopied ? '✅ Copié !' : '📋 Copier la clé API' }}
                </button>
              </div>

              <div class="bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-300 rounded-2xl p-6">
                <div class="flex items-start gap-4">
                  <div class="w-12 h-12 bg-yellow-500 rounded-xl flex items-center justify-center flex-shrink-0">
                    <svg class="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path>
                    </svg>
                  </div>
                  <div>
                    <p class="text-base font-bold text-yellow-900 mb-2">⚠️ Important - Sécurité</p>
                    <p class="text-sm text-yellow-800">
                      Gardez cette clé <strong>confidentielle</strong>. Ne la partagez jamais publiquement ou dans votre code front-end visible.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Widget Embed Code Section -->
          <div class="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div class="bg-gradient-to-r from-blue-500 to-cyan-600 p-6">
              <h2 class="text-2xl font-bold text-white flex items-center gap-3">
                <span class="text-3xl">📝</span>
                <span>Code d'intégration Widget</span>
              </h2>
              <p class="text-blue-100 mt-2">
                Intégrez le chatbot sur votre site web en quelques secondes
              </p>
            </div>
            <div class="p-8">
              <div class="mb-6 bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-2xl p-6">
                <h4 class="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <span>📍</span>
                  <span>Où placer le code ?</span>
                </h4>
                <p class="text-gray-700 mb-3">
                  Copiez le code ci-dessous et collez-le juste avant la balise de fermeture 
                  <code class="bg-white px-3 py-1 rounded-lg font-mono text-red-600 border-2 border-red-200">&lt;/body&gt;</code> 
                  de votre site web.
                </p>
              </div>
              
              <div class="relative bg-gray-900 rounded-2xl overflow-hidden shadow-2xl border-4 border-gray-700">
                <div class="absolute top-4 right-4 z-10">
                  <button
                    @click="copyEmbedCode"
                    class="bg-gradient-to-r from-[#9c1ffb] to-purple-600 hover:from-[#8a1ae0] hover:to-purple-700 text-white px-6 py-3 rounded-xl text-base font-bold transition shadow-lg hover:scale-105"
                  >
                    {{ embedCopied ? '✅ Copié !' : '📋 Copier le code' }}
                  </button>
                </div>
                <pre class="p-8 overflow-x-auto text-base text-gray-100 font-mono"><code>{{ embedCode || 'Chargement...' }}</code></pre>
              </div>
            </div>
          </div>

          <!-- API REST Documentation -->
          <div class="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div class="bg-gradient-to-r from-purple-500 to-pink-600 p-6">
              <h2 class="text-2xl font-bold text-white flex items-center gap-3">
                <span class="text-3xl">🔌</span>
                <span>API REST - Intégration avancée</span>
              </h2>
              <p class="text-purple-100 mt-2">
                Créez votre propre interface de chat personnalisée
              </p>
            </div>
            <div class="p-8 space-y-6">
              <!-- Base URL -->
              <div>
                <h3 class="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <span>🌐</span>
                  <span>URL de base</span>
                </h3>
                <code class="block bg-gradient-to-br from-gray-50 to-purple-50 p-5 rounded-2xl border-2 border-purple-200 text-base font-mono text-gray-900 font-bold">
                  {{ apiBaseUrl }}/api/v1/widget
                </code>
              </div>

              <!-- Headers Required -->
              <div>
                <h3 class="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <span>🔐</span>
                  <span>Header d'authentification</span>
                </h3>
                <code class="block bg-gradient-to-br from-gray-50 to-blue-50 p-5 rounded-2xl border-2 border-blue-200 text-base font-mono text-gray-900 font-bold">
                  x-api-key: {{ apiKey || 'VOTRE_API_KEY' }}
                </code>
              </div>

              <!-- Endpoints -->
              <div>
                <h3 class="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <span>📡</span>
                  <span>Endpoints disponibles</span>
                </h3>
                <div class="space-y-4">
                  <div class="group bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-2xl p-6 hover:shadow-xl transition">
                    <div class="flex items-center gap-3 mb-3">
                      <span class="bg-gradient-to-r from-blue-500 to-cyan-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-md">POST</span>
                      <code class="text-lg font-mono font-bold text-gray-900">/init</code>
                    </div>
                    <p class="text-base text-gray-700 font-medium">Initialiser une nouvelle conversation</p>
                  </div>

                  <div class="group bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-2xl p-6 hover:shadow-xl transition">
                    <div class="flex items-center gap-3 mb-3">
                      <span class="bg-gradient-to-r from-blue-500 to-cyan-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-md">POST</span>
                      <code class="text-lg font-mono font-bold text-gray-900">/message</code>
                    </div>
                    <p class="text-base text-gray-700 font-medium mb-3">Envoyer un message</p>
                    <pre class="text-sm bg-white p-4 rounded-xl border-2 border-blue-200 text-gray-800 font-mono">{ "conversationId": "...", "message": "Bonjour" }</pre>
                  </div>

                  <div class="group bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 rounded-2xl p-6 hover:shadow-xl transition">
                    <div class="flex items-center gap-3 mb-3">
                      <span class="bg-gradient-to-r from-purple-500 to-pink-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-md">POST</span>
                      <code class="text-lg font-mono font-bold text-gray-900">/message/stream</code>
                    </div>
                    <p class="text-base text-gray-700 font-medium">Streaming temps réel (SSE)</p>
                  </div>

                  <div class="group bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-2xl p-6 hover:shadow-xl transition">
                    <div class="flex items-center gap-3 mb-3">
                      <span class="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-md">GET</span>
                      <code class="text-lg font-mono font-bold text-gray-900">/config</code>
                    </div>
                    <p class="text-base text-gray-700 font-medium">Configuration de l'assistant</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Test Integration -->
          <div class="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div class="bg-gradient-to-r from-orange-500 to-red-600 p-6">
              <h2 class="text-2xl font-bold text-white flex items-center gap-3">
                <span class="text-3xl">🧪</span>
                <span>Test rapide de l'intégration</span>
              </h2>
              <p class="text-orange-100 mt-2">
                Fichier HTML de test prêt à l'emploi
              </p>
            </div>
            <div class="p-8">
              <div class="mb-6 bg-gradient-to-br from-orange-50 to-red-50 border-2 border-orange-200 rounded-2xl p-6">
                <h4 class="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <span>💻</span>
                  <span>Comment tester ?</span>
                </h4>
                <ol class="text-gray-700 space-y-2 list-decimal list-inside">
                  <li>Copiez le code HTML ci-dessous</li>
                  <li>Créez un fichier <code class="bg-white px-3 py-1 rounded-lg font-mono text-sm border-2 border-orange-200">test.html</code></li>
                  <li>Collez le code et ouvrez le fichier dans votre navigateur</li>
                  <li>Le chatbot apparaîtra en bas à droite ! 🎉</li>
                </ol>
              </div>
              
              <div class="bg-gray-900 rounded-2xl overflow-hidden shadow-2xl border-4 border-gray-700">
                <pre class="p-8 overflow-x-auto text-base text-gray-100 font-mono"><code>&lt;!DOCTYPE html&gt;
&lt;html lang="fr"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1.0"&gt;
  &lt;title&gt;Test AI Assistant&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;h1 style="text-align: center; margin-top: 50px;"&gt;🎉 Ma Page de Test&lt;/h1&gt;
  &lt;p style="text-align: center; color: #666;"&gt;Le widget apparaîtra en bas à droite&lt;/p&gt;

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
  </ModernLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute } from 'vue-router';
import { apiClient } from '@/api/client';
import { API_CONFIG } from '@/config/api';
import ModernLayout from '@/components/layout/ModernLayout.vue';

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


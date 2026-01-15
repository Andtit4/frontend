<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-7xl mx-auto px-4">
      <!-- Header -->
      <div class="mb-8">
        <button
          @click="$router.push('/admin/assistants')"
          class="text-blue-600 hover:text-blue-700 flex items-center gap-2 mb-4"
        >
          ← Retour à la liste
        </button>
        <h1 class="text-3xl font-bold text-gray-900 mb-2">Détails de l'Assistant</h1>
        <p class="text-gray-600">Configuration et données complètes</p>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p class="text-gray-600 mt-4">Chargement des détails...</p>
      </div>

      <!-- Error Display -->
      <div v-else-if="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
        {{ error }}
      </div>

      <!-- Assistant Details -->
      <div v-else-if="assistant" class="space-y-6">
        <!-- Basic Info Card -->
        <div class="bg-white rounded-xl shadow-lg p-6">
          <h2 class="text-2xl font-bold text-gray-900 mb-4">Informations Générales</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Nom</label>
              <p class="text-gray-900">{{ assistant.name }}</p>
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Statut</label>
              <span
                :class="{
                  'bg-green-100 text-green-800': assistant.isActive,
                  'bg-red-100 text-red-800': !assistant.isActive
                }"
                class="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full"
              >
                {{ assistant.isActive ? 'Actif' : 'Inactif' }}
              </span>
            </div>
            <div class="md:col-span-2">
              <label class="block text-sm font-semibold text-gray-700 mb-1">Description</label>
              <p class="text-gray-900">{{ assistant.description || 'Aucune description' }}</p>
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Entreprise</label>
              <p class="text-gray-900">{{ assistant.company?.name || 'N/A' }}</p>
              <p class="text-xs text-gray-500">{{ assistant.company?.email }}</p>
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Créé par</label>
              <p class="text-gray-900">
                {{ assistant.createdBy ? `${assistant.createdBy.firstName} ${assistant.createdBy.lastName}` : 'N/A' }}
              </p>
              <p class="text-xs text-gray-500">{{ assistant.createdBy?.email }}</p>
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">API Key</label>
              <p class="text-gray-900 font-mono text-sm">{{ assistant.apiKey }}</p>
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Date de création</label>
              <p class="text-gray-900">{{ formatDate(assistant.createdAt) }}</p>
            </div>
          </div>
        </div>

        <!-- Statistics Card -->
        <div class="bg-white rounded-xl shadow-lg p-6">
          <h2 class="text-2xl font-bold text-gray-900 mb-4">Statistiques</h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div class="bg-blue-50 rounded-lg p-4">
              <div class="text-3xl font-bold text-blue-600">{{ assistant.stats?.conversationCount || 0 }}</div>
              <div class="text-sm text-gray-600 mt-1">Conversations</div>
            </div>
            <div class="bg-green-50 rounded-lg p-4">
              <div class="text-3xl font-bold text-green-600">{{ assistant.stats?.totalMessages || 0 }}</div>
              <div class="text-sm text-gray-600 mt-1">Messages</div>
            </div>
            <div class="bg-purple-50 rounded-lg p-4">
              <div class="text-3xl font-bold text-purple-600">
                {{ assistant.totalConversations || 0 }}
              </div>
              <div class="text-sm text-gray-600 mt-1">Conversations totales</div>
            </div>
          </div>
        </div>

        <!-- Configuration Card -->
        <div class="bg-white rounded-xl shadow-lg p-6">
          <h2 class="text-2xl font-bold text-gray-900 mb-4">Configuration</h2>
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Message de bienvenue</label>
              <p class="text-gray-900 bg-gray-50 p-3 rounded-lg">
                {{ assistant.config?.welcomeMessage || 'Bonjour ! Comment puis-je vous aider ?' }}
              </p>
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Instructions système</label>
              <p class="text-gray-900 bg-gray-50 p-3 rounded-lg whitespace-pre-wrap">
                {{ assistant.config?.systemInstructions || 'Aucune instruction' }}
              </p>
            </div>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-1">Couleur primaire</label>
                <div class="flex items-center gap-2">
                  <div
                    class="w-8 h-8 rounded border border-gray-300"
                    :style="{ backgroundColor: assistant.config?.primaryColor || '#3B82F6' }"
                  ></div>
                  <span class="text-sm">{{ assistant.config?.primaryColor || '#3B82F6' }}</span>
                </div>
              </div>
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-1">Taille de police</label>
                <p class="text-gray-900">{{ assistant.config?.fontSize || '14px' }}</p>
              </div>
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-1">Position</label>
                <p class="text-gray-900">{{ assistant.config?.position || 'bottom-right' }}</p>
              </div>
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-1">Publié</label>
                <span
                  :class="{
                    'bg-blue-100 text-blue-800': assistant.isPublished,
                    'bg-gray-100 text-gray-800': !assistant.isPublished
                  }"
                  class="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full"
                >
                  {{ assistant.isPublished ? 'Oui' : 'Non' }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Model & Tone Card -->
        <div class="bg-white rounded-xl shadow-lg p-6">
          <h2 class="text-2xl font-bold text-gray-900 mb-4">Modèle IA & Ton</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Modèle</label>
              <p class="text-gray-900 font-mono">{{ assistant.model || 'mixtral-8x7b-32768' }}</p>
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Température</label>
              <p class="text-gray-900">{{ assistant.temperature || 0.7 }}</p>
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Ton</label>
              <p class="text-gray-900">{{ getToneLabel(assistant.tone) }}</p>
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Langue</label>
              <p class="text-gray-900">{{ assistant.language || 'fr' }}</p>
            </div>
          </div>
        </div>

        <!-- Knowledge Base Card -->
        <div v-if="assistant.config?.knowledgeBase && assistant.config.knowledgeBase.length > 0" class="bg-white rounded-xl shadow-lg p-6">
          <h2 class="text-2xl font-bold text-gray-900 mb-4">Base de Connaissances</h2>
          <div class="space-y-2">
            <div
              v-for="(item, index) in assistant.config.knowledgeBase"
              :key="index"
              class="p-3 bg-gray-50 rounded-lg"
            >
              <p class="text-sm text-gray-900">{{ item }}</p>
            </div>
          </div>
        </div>

        <!-- Image Profile -->
        <div v-if="assistant.profileImage" class="bg-white rounded-xl shadow-lg p-6">
          <h2 class="text-2xl font-bold text-gray-900 mb-4">Image de Profil</h2>
          <img
            :src="`http://72.60.124.186:6010${assistant.profileImage}`"
            :alt="assistant.name"
            class="w-32 h-32 rounded-full object-cover border-4 border-gray-200"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { adminApi } from '@/api';

const route = useRoute();
const assistantId = route.params.id as string;

// State
const loading = ref(true);
const error = ref<string | null>(null);
const assistant = ref<any>(null);

// Methods
async function loadAssistantDetails() {
  loading.value = true;
  error.value = null;

  try {
    const response = await adminApi.getAssistantDetails(assistantId);

    if (response.success && response.data) {
      assistant.value = response.data.assistant;
    } else {
      error.value = response.error || 'Erreur lors du chargement';
    }
  } catch (err: any) {
    error.value = err.message || 'Erreur lors du chargement';
  } finally {
    loading.value = false;
  }
}

function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function getToneLabel(tone: string): string {
  const labels: Record<string, string> = {
    professional: 'Professionnel',
    friendly: 'Amical',
    casual: 'Décontracté',
    formal: 'Formel'
  };
  return labels[tone] || tone || 'Non défini';
}

onMounted(() => {
  loadAssistantDetails();
});
</script>






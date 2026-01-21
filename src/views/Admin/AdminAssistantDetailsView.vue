<template>
  <ModernLayout
    page-title="Détails de l'Assistant"
    :page-subtitle="assistant ? assistant.name : 'Configuration et données complètes'"
    show-back-button
  >
    <div class="space-y-8">
      <!-- Loading State -->
      <div v-if="loading" class="text-center py-20">
        <div class="inline-block animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-[#9c1ffb]"></div>
        <p class="text-gray-600 mt-6 font-medium text-lg">Chargement des détails...</p>
      </div>

      <!-- Error Display -->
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

      <!-- Assistant Details -->
      <div v-else-if="assistant" class="space-y-6">
        <!-- Basic Info Card -->
        <div class="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          <h2 class="text-2xl font-bold text-gray-900 mb-6">Informations Générales</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="p-4 bg-gray-50 rounded-xl">
              <label class="block text-sm font-bold text-gray-600 mb-2">Nom</label>
              <p class="text-lg font-bold text-gray-900">{{ assistant.name }}</p>
            </div>
            <div class="p-4 bg-gray-50 rounded-xl">
              <label class="block text-sm font-bold text-gray-600 mb-2">Statut</label>
              <span
                :class="{
                  'bg-green-100 text-green-700': assistant.isActive,
                  'bg-red-100 text-red-700': !assistant.isActive
                }"
                class="px-3 py-1.5 inline-flex text-xs font-bold rounded-xl"
              >
                {{ assistant.isActive ? 'Actif' : 'Inactif' }}
              </span>
            </div>
            <div class="md:col-span-2 p-4 bg-gray-50 rounded-xl">
              <label class="block text-sm font-bold text-gray-600 mb-2">Description</label>
              <p class="text-base text-gray-900">{{ assistant.description || 'Aucune description' }}</p>
            </div>
            <div class="p-4 bg-gray-50 rounded-xl">
              <label class="block text-sm font-bold text-gray-600 mb-2">Entreprise</label>
              <p class="text-base font-bold text-gray-900">{{ assistant.company?.name || 'N/A' }}</p>
              <p class="text-xs text-gray-600 mt-1">{{ assistant.company?.email }}</p>
            </div>
            <div class="p-4 bg-gray-50 rounded-xl">
              <label class="block text-sm font-bold text-gray-600 mb-2">Créé par</label>
              <p class="text-base font-bold text-gray-900">
                {{ assistant.createdBy ? `${assistant.createdBy.firstName} ${assistant.createdBy.lastName}` : 'N/A' }}
              </p>
              <p class="text-xs text-gray-600 mt-1">{{ assistant.createdBy?.email }}</p>
            </div>
            <div class="p-4 bg-gray-50 rounded-xl">
              <label class="block text-sm font-bold text-gray-600 mb-2">API Key</label>
              <p class="text-base font-mono text-gray-900 break-all">{{ assistant.apiKey }}</p>
            </div>
            <div class="p-4 bg-gray-50 rounded-xl">
              <label class="block text-sm font-bold text-gray-600 mb-2">Date de création</label>
              <p class="text-base font-bold text-gray-900">{{ formatDate(assistant.createdAt) }}</p>
            </div>
          </div>
        </div>

        <!-- Statistics Card -->
        <div class="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          <h2 class="text-2xl font-bold text-gray-900 mb-6">Statistiques</h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div class="bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-2xl p-6">
              <div class="text-4xl font-bold text-blue-600 mb-2">{{ assistant.stats?.conversationCount || 0 }}</div>
              <div class="text-sm font-bold text-gray-700">Conversations</div>
            </div>
            <div class="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-2xl p-6">
              <div class="text-4xl font-bold text-green-600 mb-2">{{ assistant.stats?.totalMessages || 0 }}</div>
              <div class="text-sm font-bold text-gray-700">Messages</div>
            </div>
            <div class="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 rounded-2xl p-6">
              <div class="text-4xl font-bold text-purple-600 mb-2">
                {{ assistant.totalConversations || 0 }}
              </div>
              <div class="text-sm font-bold text-gray-700">Conversations totales</div>
            </div>
          </div>
        </div>

        <!-- Configuration Card -->
        <div class="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          <h2 class="text-2xl font-bold text-gray-900 mb-6">Configuration</h2>
          <div class="space-y-6">
            <div class="p-4 bg-gray-50 rounded-xl">
              <label class="block text-sm font-bold text-gray-600 mb-2">Message de bienvenue</label>
              <p class="text-base text-gray-900">
                {{ assistant.config?.welcomeMessage || 'Bonjour ! Comment puis-je vous aider ?' }}
              </p>
            </div>
            <div class="p-4 bg-gray-50 rounded-xl">
              <label class="block text-sm font-bold text-gray-600 mb-2">Instructions système</label>
              <p class="text-base text-gray-900 whitespace-pre-wrap">
                {{ assistant.config?.systemInstructions || 'Aucune instruction' }}
              </p>
            </div>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div class="p-4 bg-gray-50 rounded-xl">
                <label class="block text-sm font-bold text-gray-600 mb-2">Couleur primaire</label>
                <div class="flex items-center gap-3">
                  <div
                    class="w-10 h-10 rounded-xl border-2 border-gray-300 shadow-md"
                    :style="{ backgroundColor: assistant.config?.primaryColor || '#3B82F6' }"
                  ></div>
                  <span class="text-sm font-bold">{{ assistant.config?.primaryColor || '#3B82F6' }}</span>
                </div>
              </div>
              <div class="p-4 bg-gray-50 rounded-xl">
                <label class="block text-sm font-bold text-gray-600 mb-2">Taille de police</label>
                <p class="text-base font-bold text-gray-900">{{ assistant.config?.fontSize || '14px' }}</p>
              </div>
              <div class="p-4 bg-gray-50 rounded-xl">
                <label class="block text-sm font-bold text-gray-600 mb-2">Position</label>
                <p class="text-base font-bold text-gray-900">{{ assistant.config?.position || 'bottom-right' }}</p>
              </div>
              <div class="p-4 bg-gray-50 rounded-xl">
                <label class="block text-sm font-bold text-gray-600 mb-2">Publié</label>
                <span
                  :class="{
                    'bg-blue-100 text-blue-700': assistant.isPublished,
                    'bg-gray-100 text-gray-700': !assistant.isPublished
                  }"
                  class="px-3 py-1.5 inline-flex text-xs font-bold rounded-xl"
                >
                  {{ assistant.isPublished ? 'Oui' : 'Non' }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Model & Tone Card -->
        <div class="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          <h2 class="text-2xl font-bold text-gray-900 mb-6">Modèle IA & Ton</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="p-4 bg-gray-50 rounded-xl">
              <label class="block text-sm font-bold text-gray-600 mb-2">Modèle</label>
              <p class="text-base font-mono font-bold text-gray-900">{{ assistant.model || 'mixtral-8x7b-32768' }}</p>
            </div>
            <div class="p-4 bg-gray-50 rounded-xl">
              <label class="block text-sm font-bold text-gray-600 mb-2">Température</label>
              <p class="text-base font-bold text-gray-900">{{ assistant.temperature || 0.7 }}</p>
            </div>
            <div class="p-4 bg-gray-50 rounded-xl">
              <label class="block text-sm font-bold text-gray-600 mb-2">Ton</label>
              <p class="text-base font-bold text-gray-900">{{ getToneLabel(assistant.tone) }}</p>
            </div>
            <div class="p-4 bg-gray-50 rounded-xl">
              <label class="block text-sm font-bold text-gray-600 mb-2">Langue</label>
              <p class="text-base font-bold text-gray-900">{{ assistant.language || 'fr' }}</p>
            </div>
          </div>
        </div>

        <!-- Knowledge Base Card -->
        <div v-if="assistant.config?.knowledgeBase && assistant.config.knowledgeBase.length > 0" class="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          <h2 class="text-2xl font-bold text-gray-900 mb-6">Base de Connaissances</h2>
          <div class="space-y-3">
            <div
              v-for="(item, index) in assistant.config.knowledgeBase"
              :key="index"
              class="p-4 bg-gray-50 rounded-xl border-2 border-gray-100"
            >
              <p class="text-sm text-gray-900 font-medium">{{ item }}</p>
            </div>
          </div>
        </div>

        <!-- Image Profile -->
        <div v-if="assistant.profileImage" class="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          <h2 class="text-2xl font-bold text-gray-900 mb-6">Image de Profil</h2>
          <img
            :src="`http://72.60.124.186:6010${assistant.profileImage}`"
            :alt="assistant.name"
            class="w-32 h-32 rounded-2xl object-cover border-4 border-gray-200 shadow-lg"
          />
        </div>
      </div>
    </div>
  </ModernLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { adminApi } from '@/api';
import ModernLayout from '@/components/layout/ModernLayout.vue';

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






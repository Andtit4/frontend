<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <div class="bg-white shadow">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-4">
            <button
              @click="$router.back()"
              class="text-gray-600 hover:text-gray-900 transition-colors"
            >
              ← Retour
            </button>
            <h1 class="text-2xl font-bold text-gray-900">
              Détail de la conversation
            </h1>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="flex justify-center items-center py-20">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        {{ error }}
      </div>
    </div>

    <!-- Content -->
    <div v-else-if="conversation" class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <!-- Info Card -->
      <div class="bg-white rounded-lg shadow p-6">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 class="text-sm font-medium text-gray-500 mb-4">Informations</h3>
            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <span class="text-sm text-gray-600">Statut</span>
                <span
                  :class="conversation.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'"
                  class="px-2 py-1 text-xs font-medium rounded-full"
                >
                  {{ conversation.isActive ? 'Active' : 'Terminée' }}
                </span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-sm text-gray-600">Session ID</span>
                <span class="text-sm font-mono text-gray-900">{{ conversation.sessionId.substring(0, 12) }}...</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-sm text-gray-600">Début</span>
                <span class="text-sm text-gray-900">{{ formatDate(conversation.startedAt) }}</span>
              </div>
              <div v-if="conversation.endedAt" class="flex items-center justify-between">
                <span class="text-sm text-gray-600">Fin</span>
                <span class="text-sm text-gray-900">{{ formatDate(conversation.endedAt) }}</span>
              </div>
            </div>
          </div>

          <div>
            <h3 class="text-sm font-medium text-gray-500 mb-4">Statistiques</h3>
            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <span class="text-sm text-gray-600">Messages</span>
                <span class="text-sm font-semibold text-gray-900">{{ conversation.totalMessages }}</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-sm text-gray-600">Tokens utilisés</span>
                <span class="text-sm font-semibold text-gray-900">{{ conversation.totalTokensUsed }}</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-sm text-gray-600">Messages utilisateur</span>
                <span class="text-sm font-semibold text-gray-900">{{ userMessageCount }}</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-sm text-gray-600">Réponses IA</span>
                <span class="text-sm font-semibold text-gray-900">{{ assistantMessageCount }}</span>
              </div>
            </div>
          </div>
        </div>

        <div v-if="conversation.userIp" class="mt-6 pt-6 border-t border-gray-200">
          <h3 class="text-sm font-medium text-gray-500 mb-2">Utilisateur</h3>
          <div class="flex items-center space-x-4 text-sm text-gray-600">
            <span>{{ conversation.userCountry || 'Pays inconnu' }}</span>
            <span>IP: {{ conversation.userIp }}</span>
          </div>
        </div>
      </div>

      <!-- Messages -->
      <div class="bg-white rounded-lg shadow">
        <div class="p-6 border-b border-gray-200">
          <h2 class="text-lg font-semibold text-gray-900">
            Messages ({{ conversation.messages?.length || 0 }})
          </h2>
        </div>

        <div class="p-6 space-y-4 max-h-[600px] overflow-y-auto">
          <div
            v-for="(message, index) in conversation.messages"
            :key="index"
            :class="message.role === 'user' ? 'flex justify-end' : 'flex justify-start'"
          >
            <div
              :class="[
                'max-w-[80%] rounded-lg p-4 shadow-sm',
                message.role === 'user'
                  ? 'bg-indigo-600 text-white'
                  : message.role === 'assistant'
                  ? 'bg-white border border-gray-200 text-gray-900'
                  : 'bg-yellow-50 border border-yellow-200 text-yellow-900'
              ]"
            >
              <div class="flex items-start justify-between mb-2">
                <span class="text-xs font-medium opacity-75">
                  {{ message.role === 'user' ? 'Utilisateur' : message.role === 'assistant' ? 'Assistant' : 'Système' }}
                </span>
                <span class="text-xs opacity-75 ml-3">
                  {{ formatTime(message.timestamp) }}
                </span>
              </div>

              <div class="text-sm whitespace-pre-wrap">
                {{ message.content }}
              </div>

              <div v-if="message.tokensUsed" class="mt-2 pt-2 border-t border-gray-300 text-xs opacity-75">
                {{ message.tokensUsed }} tokens
              </div>
            </div>
          </div>

          <div v-if="!conversation.messages || conversation.messages.length === 0" class="text-center py-8 text-gray-500">
            Aucun message dans cette conversation
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div v-if="conversation.isActive" class="bg-white rounded-lg shadow p-6">
        <h3 class="text-sm font-medium text-gray-700 mb-4">Actions</h3>
        <button
          @click="endConversation"
          :disabled="endingConversation"
          class="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white rounded-lg transition-colors"
        >
          {{ endingConversation ? 'Fermeture...' : 'Marquer comme terminée' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { conversationsApi, type Conversation } from '@/api';

const route = useRoute();
const router = useRouter();
const conversationId = route.params.id as string;

const loading = ref(false);
const error = ref('');
const conversation = ref<Conversation | null>(null);
const endingConversation = ref(false);

/**
 * User message count
 */
const userMessageCount = computed(() => {
  return conversation.value?.messages?.filter(m => m.role === 'user').length || 0;
});

/**
 * Assistant message count
 */
const assistantMessageCount = computed(() => {
  return conversation.value?.messages?.filter(m => m.role === 'assistant').length || 0;
});

/**
 * Format date
 */
const formatDate = (date: Date | string): string => {
  return new Date(date).toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

/**
 * Format time
 */
const formatTime = (date: Date | string): string => {
  return new Date(date).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit'
  });
};

/**
 * Load conversation
 */
const loadConversation = async () => {
  loading.value = true;
  error.value = '';

  try {
    conversation.value = await conversationsApi.getConversationById(conversationId);
  } catch (err: any) {
    console.error('Error loading conversation:', err);
    error.value = err.response?.data?.error || 'Erreur lors du chargement de la conversation';
  } finally {
    loading.value = false;
  }
};

/**
 * End conversation
 */
const endConversation = async () => {
  if (!confirm('Voulez-vous vraiment marquer cette conversation comme terminée ?')) {
    return;
  }

  endingConversation.value = true;

  try {
    await conversationsApi.endConversation(conversationId);
    await loadConversation();
    alert('Conversation marquée comme terminée');
  } catch (err: any) {
    console.error('Error ending conversation:', err);
    alert(err.response?.data?.error || 'Erreur lors de la fermeture de la conversation');
  } finally {
    endingConversation.value = false;
  }
};

onMounted(() => {
  loadConversation();
});
</script>


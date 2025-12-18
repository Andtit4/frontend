<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <div class="bg-white shadow">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-4">
            <router-link
              :to="`/dashboard`"
              class="text-gray-600 hover:text-gray-900 transition-colors"
            >
              ← Retour
            </router-link>
            <h1 class="text-2xl font-bold text-gray-900">
              Historique des conversations
            </h1>
          </div>
          <div class="flex items-center space-x-4">
            <button
              @click="loadConversations"
              :disabled="loading"
              class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white rounded-lg transition-colors"
            >
              {{ loading ? 'Chargement...' : 'Actualiser' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading && conversations.length === 0" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="flex justify-center items-center py-20">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        {{ error }}
      </div>
    </div>

    <!-- Content -->
    <div v-else class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <!-- Stats Cards -->
      <div v-if="stats" class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div class="bg-white rounded-lg shadow p-4">
          <p class="text-xs text-gray-600">Total</p>
          <p class="text-2xl font-bold text-gray-900">{{ stats.totalConversations }}</p>
        </div>
        <div class="bg-white rounded-lg shadow p-4">
          <p class="text-xs text-gray-600">Actives</p>
          <p class="text-2xl font-bold text-green-600">{{ stats.activeConversations }}</p>
        </div>
        <div class="bg-white rounded-lg shadow p-4">
          <p class="text-xs text-gray-600">Messages</p>
          <p class="text-2xl font-bold text-blue-600">{{ stats.totalMessages }}</p>
        </div>
        <div class="bg-white rounded-lg shadow p-4">
          <p class="text-xs text-gray-600">Tokens</p>
          <p class="text-2xl font-bold text-orange-600">{{ formatNumber(stats.totalTokens) }}</p>
        </div>
        <div class="bg-white rounded-lg shadow p-4">
          <p class="text-xs text-gray-600">Moy/Conv</p>
          <p class="text-2xl font-bold text-purple-600">{{ Math.round(stats.avgMessagesPerConv) }}</p>
        </div>
        <div class="bg-white rounded-lg shadow p-4">
          <p class="text-xs text-gray-600">Tokens/Conv</p>
          <p class="text-2xl font-bold text-pink-600">{{ Math.round(stats.avgTokensPerConv) }}</p>
        </div>
      </div>

      <!-- Search Bar -->
      <div class="bg-white rounded-lg shadow p-4">
        <div class="flex items-center space-x-4">
          <div class="flex-1">
            <input
              v-model="searchTerm"
              @keyup.enter="handleSearch"
              type="text"
              placeholder="Rechercher dans les conversations..."
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <button
            @click="handleSearch"
            class="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
          >
              Rechercher
          </button>
          <button
            v-if="isSearching"
            @click="clearSearch"
            class="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg transition-colors"
          >
            Effacer
          </button>
        </div>
      </div>

      <!-- Empty State -->
      <div v-if="conversations.length === 0 && !loading" class="bg-yellow-50 border border-yellow-200 rounded-lg p-8">
        <div class="text-center">
          <div class="text-6xl font-bold text-yellow-600">0</div>
          <h3 class="text-xl font-semibold text-yellow-800 mt-4 mb-2">
            {{ isSearching ? 'Aucun résultat' : 'Aucune conversation' }}
          </h3>
          <p class="text-yellow-700">
            {{ isSearching ? 'Essayez avec d\'autres mots-clés' : 'Les conversations s\'afficheront ici une fois que des utilisateurs auront interagi avec votre assistant.' }}
          </p>
        </div>
      </div>

      <!-- Conversations List -->
      <div v-else class="space-y-4">
        <div
          v-for="conversation in conversations"
          :key="conversation._id"
          @click="viewConversation(conversation._id)"
          class="bg-white rounded-lg shadow hover:shadow-lg transition-shadow cursor-pointer p-6"
        >
          <div class="flex items-start justify-between">
            <div class="flex-1">
              <div class="flex items-center space-x-3 mb-2">
                <span
                  v-if="conversation.isActive"
                  class="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full"
                >
                  Active
                </span>
                <span v-else class="px-2 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded-full">
                  Terminée
                </span>
                <span class="text-sm text-gray-500">
                  ID: {{ conversation.sessionId.substring(0, 8) }}...
                </span>
              </div>

              <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3">
                <div>
                  <p class="text-xs text-gray-500">Messages</p>
                  <p class="text-lg font-semibold text-gray-900">{{ conversation.totalMessages }}</p>
                </div>
                <div>
                  <p class="text-xs text-gray-500">Tokens</p>
                  <p class="text-lg font-semibold text-gray-900">{{ conversation.totalTokensUsed }}</p>
                </div>
                <div>
                  <p class="text-xs text-gray-500">Début</p>
                  <p class="text-sm text-gray-900">{{ formatDate(conversation.startedAt) }}</p>
                </div>
                <div v-if="conversation.endedAt">
                  <p class="text-xs text-gray-500">Fin</p>
                  <p class="text-sm text-gray-900">{{ formatDate(conversation.endedAt) }}</p>
                </div>
                <div v-else>
                  <p class="text-xs text-gray-500">Durée</p>
                  <p class="text-sm text-gray-900">{{ getDuration(conversation.startedAt) }}</p>
                </div>
              </div>

              <div v-if="conversation.userIp" class="mt-3 flex items-center space-x-4 text-xs text-gray-500">
                <span>{{ conversation.userCountry || 'Unknown' }}</span>
                <span>{{ conversation.userIp }}</span>
              </div>
            </div>

            <div class="ml-4">
              <button class="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                →
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div v-if="pagination && pagination.totalPages > 1" class="bg-white rounded-lg shadow p-4">
        <div class="flex items-center justify-between">
          <button
            @click="previousPage"
            :disabled="pagination.page === 1 || loading"
            class="px-4 py-2 bg-gray-200 hover:bg-gray-300 disabled:bg-gray-100 disabled:text-gray-400 text-gray-700 rounded-lg transition-colors"
          >
            ← Précédent
          </button>

          <span class="text-sm text-gray-600">
            Page {{ pagination.page }} sur {{ pagination.totalPages }}
            ({{ pagination.total }} conversations)
          </span>

          <button
            @click="nextPage"
            :disabled="!pagination.hasMore || loading"
            class="px-4 py-2 bg-gray-200 hover:bg-gray-300 disabled:bg-gray-100 disabled:text-gray-400 text-gray-700 rounded-lg transition-colors"
          >
            Suivant →
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { conversationsApi, type Conversation, type Pagination, type ConversationStats } from '@/api';

const route = useRoute();
const router = useRouter();
const assistantId = route.params.id as string;

const loading = ref(false);
const error = ref('');
const conversations = ref<Conversation[]>([]);
const pagination = ref<Pagination | null>(null);
const stats = ref<ConversationStats | null>(null);
const searchTerm = ref('');
const isSearching = ref(false);

/**
 * Format number with thousands separator
 */
const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('fr-FR').format(num);
};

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
 * Get duration
 */
const getDuration = (startDate: Date | string): string => {
  const start = new Date(startDate);
  const now = new Date();
  const diff = now.getTime() - start.getTime();
  const minutes = Math.floor(diff / 60000);
  
  if (minutes < 60) {
    return `${minutes} min`;
  }
  
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours}h ${minutes % 60}min`;
  }
  
  const days = Math.floor(hours / 24);
  return `${days}j ${hours % 24}h`;
};

/**
 * Load conversations
 */
const loadConversations = async (page = 1) => {
  loading.value = true;
  error.value = '';

  try {
    const result = await conversationsApi.getAssistantConversations(assistantId, page, 20, false);
    console.log('API Response:', result); // Debug
    
    if (result && typeof result === 'object') {
      conversations.value = result.conversations || [];
      pagination.value = result.pagination || null;
    } else {
      conversations.value = [];
      pagination.value = null;
    }
  } catch (err: any) {
    console.error('Error loading conversations:', err);
    console.error('Error details:', err.response?.data);
    error.value = err.response?.data?.error || 'Erreur lors du chargement des conversations';
    conversations.value = [];
  } finally {
    loading.value = false;
  }
};

/**
 * Load stats
 */
const loadStats = async () => {
  try {
    stats.value = await conversationsApi.getConversationStats(assistantId);
  } catch (err) {
    console.error('Error loading stats:', err);
  }
};

/**
 * Handle search
 */
const handleSearch = async () => {
  if (!searchTerm.value.trim()) {
    clearSearch();
    return;
  }

  loading.value = true;
  error.value = '';
  isSearching.value = true;

  try {
    const result = await conversationsApi.searchConversations(assistantId, searchTerm.value, 1, 20);
    
    if (result && typeof result === 'object') {
      conversations.value = result.conversations || [];
      pagination.value = result.pagination || null;
    } else {
      conversations.value = [];
      pagination.value = null;
    }
  } catch (err: any) {
    console.error('Error searching conversations:', err);
    error.value = err.response?.data?.error || 'Erreur lors de la recherche';
    conversations.value = [];
  } finally {
    loading.value = false;
  }
};

/**
 * Clear search
 */
const clearSearch = () => {
  searchTerm.value = '';
  isSearching.value = false;
  loadConversations();
};

/**
 * View conversation
 */
const viewConversation = (conversationId: string) => {
  router.push(`/conversations/${conversationId}`);
};

/**
 * Previous page
 */
const previousPage = () => {
  if (pagination.value && pagination.value.page > 1) {
    loadConversations(pagination.value.page - 1);
  }
};

/**
 * Next page
 */
const nextPage = () => {
  if (pagination.value && pagination.value.hasMore) {
    loadConversations(pagination.value.page + 1);
  }
};

onMounted(() => {
  loadConversations();
  loadStats();
});
</script>


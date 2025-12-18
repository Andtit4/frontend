<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <div class="bg-white shadow">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-4">
            <router-link
              :to="`/assistants/${assistantId}`"
              class="text-gray-600 hover:text-gray-900 transition-colors"
            >
              ← Retour
            </router-link>
            <h1 class="text-2xl font-bold text-gray-900">
              Statistiques
            </h1>
          </div>
          <div class="flex items-center space-x-4">
            <button
              @click="loadStats"
              :disabled="loading"
              class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white rounded-lg transition-colors flex items-center space-x-2"
            >
              <span>{{ loading ? 'Chargement...' : 'Actualiser' }}</span>
            </button>
            <select
              v-model="selectedPeriod"
              @change="loadStats"
              class="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option :value="7">7 derniers jours</option>
              <option :value="30">30 derniers jours</option>
              <option :value="90">90 derniers jours</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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

    <!-- Stats Content -->
    <div v-else-if="stats" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <!-- Last Update Info -->
      <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center justify-between">
        <div class="flex items-center space-x-2">
          <span class="text-blue-700 font-semibold">Date:</span>
          <span class="text-sm text-blue-700">
            Dernière actualisation : {{ lastUpdate.toLocaleString('fr-FR') }}
          </span>
        </div>
        <div class="text-sm text-blue-600">
          Période : {{ selectedPeriod }} jours
        </div>
      </div>

      <!-- No Data Warning -->
      <div v-if="stats.overview.totalConversations === 0" class="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
        <div class="flex items-start space-x-3">
          <span class="text-3xl font-bold text-yellow-600">!</span>
          <div>
            <h3 class="text-lg font-semibold text-yellow-800 mb-2">Aucune donnée disponible</h3>
            <p class="text-yellow-700 mb-4">
              Cet assistant n'a pas encore reçu de conversations. Pour générer des statistiques :
            </p>
            <ol class="list-decimal list-inside text-yellow-700 space-y-2 mb-4">
              <li>Ouvrez le widget sur votre site</li>
              <li>Envoyez quelques messages au chatbot</li>
              <li>Revenez ici et cliquez sur "Actualiser"</li>
            </ol>
            <button
              @click="$router.push(`/assistants/${assistantId}/integration`)"
              class="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              → Voir l'intégration
            </button>
          </div>
        </div>
      </div>

      <!-- Overview Cards -->
      <div v-if="stats.overview.totalConversations > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <!-- Total Conversations -->
        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Conversations</p>
              <p class="text-3xl font-bold text-gray-900 mt-2">
                {{ stats.overview.totalConversations }}
              </p>
              <p class="text-sm text-gray-500 mt-1">
                {{ stats.overview.activeConversations }} actives
              </p>
            </div>
            <div class="text-4xl font-bold text-indigo-600">C</div>
          </div>
        </div>

        <!-- Total Messages -->
        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Messages</p>
              <p class="text-3xl font-bold text-gray-900 mt-2">
                {{ stats.overview.totalMessages }}
              </p>
              <p class="text-sm text-gray-500 mt-1">
                Moy. {{ stats.overview.avgMessagesPerConversation }} / conv
              </p>
            </div>
            <div class="text-4xl font-bold text-green-600">M</div>
          </div>
        </div>

        <!-- Total Tokens -->
        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Tokens utilisés</p>
              <p class="text-3xl font-bold text-gray-900 mt-2">
                {{ formatNumber(stats.overview.totalTokens) }}
              </p>
              <p class="text-sm text-gray-500 mt-1">
                Moy. {{ stats.overview.avgTokensPerMessage }} / msg
              </p>
            </div>
            <div class="text-4xl font-bold text-orange-600">T</div>
          </div>
        </div>

        <!-- Avg Tokens per Conv -->
        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Tokens / Conv</p>
              <p class="text-3xl font-bold text-gray-900 mt-2">
                {{ formatNumber(stats.overview.avgTokensPerConversation) }}
              </p>
              <p class="text-sm text-gray-500 mt-1">
                Moyenne
              </p>
            </div>
            <div class="text-4xl font-bold text-purple-600">A</div>
          </div>
        </div>
      </div>

      <!-- Charts Row 1 -->
      <div v-if="stats.overview.totalConversations > 0" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Conversations per Day -->
        <div class="bg-white rounded-lg shadow p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">
            Conversations par jour
          </h3>
          <div class="h-64">
            <canvas ref="conversationsChartRef"></canvas>
          </div>
        </div>

        <!-- Messages per Day -->
        <div class="bg-white rounded-lg shadow p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">
            Messages par jour
          </h3>
          <div class="h-64">
            <canvas ref="messagesChartRef"></canvas>
          </div>
        </div>
      </div>

      <!-- Charts Row 2 -->
      <div v-if="stats.overview.totalConversations > 0" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Tokens per Day -->
        <div class="bg-white rounded-lg shadow p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">
            Tokens utilisés par jour
          </h3>
          <div class="h-64">
            <canvas ref="tokensChartRef"></canvas>
          </div>
        </div>

        <!-- Conversations by Hour -->
        <div class="bg-white rounded-lg shadow p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">
            Répartition par heure
          </h3>
          <div class="h-64">
            <canvas ref="hourlyChartRef"></canvas>
          </div>
        </div>
      </div>

      <!-- Top Questions -->
      <div v-if="stats.overview.totalConversations > 0" class="bg-white rounded-lg shadow p-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">
          Questions les plus fréquentes
        </h3>
        <div v-if="stats.topQuestions.length === 0" class="text-gray-500 text-center py-8">
          Aucune question pour le moment
        </div>
        <div v-else class="space-y-3">
          <div
            v-for="(question, index) in stats.topQuestions"
            :key="index"
            class="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <div class="flex items-center space-x-3 flex-1 min-w-0">
              <span class="font-semibold text-indigo-600">{{ index + 1 }}</span>
              <span class="text-gray-700 truncate">{{ question.question }}</span>
            </div>
            <span class="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm font-medium ml-4">
              {{ question.count }}×
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, nextTick } from 'vue';
import { useRoute } from 'vue-router';
import { analyticsApi, type AssistantStats } from '@/api';
import Chart from 'chart.js/auto';
import type { ChartConfiguration } from 'chart.js';

const route = useRoute();
const assistantId = route.params.id as string;

const loading = ref(false);
const error = ref('');
const stats = ref<AssistantStats | null>(null);
const selectedPeriod = ref(30);
const lastUpdate = ref<Date>(new Date());

// Chart refs
const conversationsChartRef = ref<HTMLCanvasElement | null>(null);
const messagesChartRef = ref<HTMLCanvasElement | null>(null);
const tokensChartRef = ref<HTMLCanvasElement | null>(null);
const hourlyChartRef = ref<HTMLCanvasElement | null>(null);

// Chart instances
let conversationsChart: Chart | null = null;
let messagesChart: Chart | null = null;
let tokensChart: Chart | null = null;
let hourlyChart: Chart | null = null;

/**
 * Format number with thousands separator
 */
const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('fr-FR').format(num);
};

/**
 * Load statistics
 */
const loadStats = async () => {
  loading.value = true;
  error.value = '';
  
  try {
    stats.value = await analyticsApi.getAssistantStats(assistantId, selectedPeriod.value);
    lastUpdate.value = new Date();
    
    // Wait for DOM update before creating charts
    await nextTick();
    createCharts();
  } catch (err: any) {
    console.error('Error loading stats:', err);
    error.value = err.response?.data?.error || 'Erreur lors du chargement des statistiques';
  } finally {
    loading.value = false;
  }
};

/**
 * Create all charts
 */
const createCharts = () => {
  if (!stats.value) return;

  // Destroy existing charts
  conversationsChart?.destroy();
  messagesChart?.destroy();
  tokensChart?.destroy();
  hourlyChart?.destroy();

  // Conversations Chart
  if (conversationsChartRef.value) {
    const ctx = conversationsChartRef.value.getContext('2d');
    if (ctx) {
      const config: ChartConfiguration = {
        type: 'line',
        data: {
          labels: stats.value.charts.conversationsByDay.map(d => 
            new Date(d.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
          ),
          datasets: [{
            label: 'Conversations',
            data: stats.value.charts.conversationsByDay.map(d => d.count),
            borderColor: 'rgb(99, 102, 241)',
            backgroundColor: 'rgba(99, 102, 241, 0.1)',
            tension: 0.4,
            fill: true
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: { precision: 0 }
            }
          }
        }
      };
      conversationsChart = new Chart(ctx, config);
    }
  }

  // Messages Chart
  if (messagesChartRef.value) {
    const ctx = messagesChartRef.value.getContext('2d');
    if (ctx) {
      const config: ChartConfiguration = {
        type: 'line',
        data: {
          labels: stats.value.charts.messagesByDay.map(d => 
            new Date(d.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
          ),
          datasets: [{
            label: 'Messages',
            data: stats.value.charts.messagesByDay.map(d => d.count),
            borderColor: 'rgb(16, 185, 129)',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            tension: 0.4,
            fill: true
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: { precision: 0 }
            }
          }
        }
      };
      messagesChart = new Chart(ctx, config);
    }
  }

  // Tokens Chart
  if (tokensChartRef.value) {
    const ctx = tokensChartRef.value.getContext('2d');
    if (ctx) {
      const config: ChartConfiguration = {
        type: 'bar',
        data: {
          labels: stats.value.charts.tokensByDay.map(d => 
            new Date(d.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
          ),
          datasets: [{
            label: 'Tokens',
            data: stats.value.charts.tokensByDay.map(d => d.count),
            backgroundColor: 'rgba(249, 115, 22, 0.6)',
            borderColor: 'rgb(249, 115, 22)',
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: { precision: 0 }
            }
          }
        }
      };
      tokensChart = new Chart(ctx, config);
    }
  }

  // Hourly Chart
  if (hourlyChartRef.value) {
    const ctx = hourlyChartRef.value.getContext('2d');
    if (ctx) {
      const config: ChartConfiguration = {
        type: 'bar',
        data: {
          labels: Array.from({ length: 24 }, (_, i) => `${i}h`),
          datasets: [{
            label: 'Conversations',
            data: stats.value.charts.conversationsByHour,
            backgroundColor: 'rgba(139, 92, 246, 0.6)',
            borderColor: 'rgb(139, 92, 246)',
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: { precision: 0 }
            }
          }
        }
      };
      hourlyChart = new Chart(ctx, config);
    }
  }
};

// Watch for period changes
watch(selectedPeriod, () => {
  loadStats();
});

onMounted(() => {
  loadStats();
});
</script>


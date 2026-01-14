<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-7xl mx-auto px-4">
      <!-- Header -->
      <div class="mb-8">
        <button
          @click="$router.push('/dashboard')"
          class="text-blue-600 hover:text-blue-700 flex items-center gap-2 mb-4"
        >
          ← Retour au tableau de bord
        </button>
        <h1 class="text-3xl font-bold text-gray-900">Administration</h1>
        <p class="text-gray-600 mt-2">Vue d'ensemble de la plateforme</p>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="flex justify-center items-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        {{ error }}
      </div>

      <!-- Content -->
      <div v-else-if="stats" class="space-y-6">
        <!-- Stats Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div class="bg-white rounded-xl shadow-sm p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm text-gray-600 mb-1">Utilisateurs</p>
                <p class="text-3xl font-bold text-gray-900">{{ stats.stats.users }}</p>
              </div>
              <div class="bg-blue-100 p-3 rounded-lg">
                <svg class="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path>
                </svg>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl shadow-sm p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm text-gray-600 mb-1">Entreprises</p>
                <p class="text-3xl font-bold text-gray-900">{{ stats.stats.companies }}</p>
              </div>
              <div class="bg-green-100 p-3 rounded-lg">
                <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
                </svg>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl shadow-sm p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm text-gray-600 mb-1">Assistants</p>
                <p class="text-3xl font-bold text-gray-900">{{ stats.stats.assistants }}</p>
              </div>
              <div class="bg-purple-100 p-3 rounded-lg">
                <svg class="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                </svg>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl shadow-sm p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm text-gray-600 mb-1">Conversations</p>
                <p class="text-3xl font-bold text-gray-900">{{ stats.stats.conversations }}</p>
              </div>
              <div class="bg-yellow-100 p-3 rounded-lg">
                <svg class="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
                </svg>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl shadow-sm p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm text-gray-600 mb-1">Messages</p>
                <p class="text-3xl font-bold text-gray-900">{{ stats.stats.messages }}</p>
              </div>
              <div class="bg-pink-100 p-3 rounded-lg">
                <svg class="w-8 h-8 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"></path>
                </svg>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl shadow-sm p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm text-gray-600 mb-1">Abonnements actifs</p>
                <p class="text-3xl font-bold text-gray-900">{{ stats.stats.activeSubscriptions }}</p>
              </div>
              <div class="bg-indigo-100 p-3 rounded-lg">
                <svg class="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
            </div>
          </div>
        </div>

        <!-- Abonnements par plan -->
        <div class="bg-white rounded-xl shadow-sm p-6">
          <h2 class="text-xl font-semibold text-gray-900 mb-4">Abonnements par plan</h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div v-for="plan in stats.subscriptionsByPlan" :key="plan._id" class="border rounded-lg p-4">
              <p class="text-sm text-gray-600">{{ getPlanLabel(plan._id) }}</p>
              <p class="text-2xl font-bold text-gray-900">{{ plan.count }}</p>
            </div>
          </div>
        </div>

        <!-- 2 colonnes -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Derniers utilisateurs -->
          <div class="bg-white rounded-xl shadow-sm p-6">
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-xl font-semibold text-gray-900">Dernières inscriptions</h2>
              <button
                @click="$router.push('/admin/users')"
                class="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                Voir tout →
              </button>
            </div>
            <div class="space-y-3">
              <div
                v-for="user in stats.recentUsers"
                :key="user._id"
                class="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition cursor-pointer"
                @click="$router.push(`/admin/users/${user._id}`)"
              >
                <div class="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-semibold">
                  {{ getUserInitials(user) }}
                </div>
                <div class="flex-1 min-w-0">
                  <p class="font-medium text-gray-900 truncate">
                    {{ user.firstName }} {{ user.lastName }}
                  </p>
                  <p class="text-sm text-gray-600 truncate">{{ user.email }}</p>
                </div>
                <div class="text-xs text-gray-500">
                  {{ formatDate(user.createdAt) }}
                </div>
              </div>
            </div>
          </div>

          <!-- Assistants les plus actifs -->
          <div class="bg-white rounded-xl shadow-sm p-6">
            <h2 class="text-xl font-semibold text-gray-900 mb-4">Assistants les plus actifs</h2>
            <div class="space-y-3">
              <div
                v-for="assistant in stats.topAssistants"
                :key="assistant._id"
                class="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition"
              >
                <div class="flex-1">
                  <p class="font-medium text-gray-900">{{ assistant.name }}</p>
                  <p class="text-sm text-gray-600">{{ assistant.company.name }}</p>
                </div>
                <div class="text-right">
                  <p class="text-sm font-medium text-gray-900">
                    {{ assistant.totalConversations }} conv.
                  </p>
                  <p class="text-xs text-gray-600">
                    {{ assistant.totalMessages }} msg
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Actions rapides -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          <button
            @click="$router.push('/admin/users')"
            class="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition text-left"
          >
            <div class="flex items-center gap-4">
              <div class="bg-blue-100 p-3 rounded-lg">
                <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path>
                </svg>
              </div>
              <div>
                <p class="font-semibold text-gray-900">Utilisateurs</p>
                <p class="text-sm text-gray-600">Gérer les comptes</p>
              </div>
            </div>
          </button>

          <button
            @click="$router.push('/admin/companies')"
            class="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition text-left"
          >
            <div class="flex items-center gap-4">
              <div class="bg-green-100 p-3 rounded-lg">
                <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
                </svg>
              </div>
              <div>
                <p class="font-semibold text-gray-900">Entreprises</p>
                <p class="text-sm text-gray-600">Abonnements</p>
              </div>
            </div>
          </button>

          <button
            @click="$router.push('/admin/plans')"
            class="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition text-left"
          >
            <div class="flex items-center gap-4">
              <div class="bg-purple-100 p-3 rounded-lg">
                <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path>
                </svg>
              </div>
              <div>
                <p class="font-semibold text-gray-900">Plans</p>
                <p class="text-sm text-gray-600">Créer, modifier</p>
              </div>
            </div>
          </button>

          <button
            @click="$router.push('/admin/orders')"
            class="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition text-left"
          >
            <div class="flex items-center gap-4">
              <div class="bg-pink-100 p-3 rounded-lg">
                <svg class="w-6 h-6 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
                </svg>
              </div>
              <div>
                <p class="font-semibold text-gray-900">Commandes</p>
                <p class="text-sm text-gray-600">Voir toutes</p>
              </div>
            </div>
          </button>

          <button
            @click="$router.push('/admin/assistants')"
            class="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition text-left"
          >
            <div class="flex items-center gap-4">
              <div class="bg-orange-100 p-3 rounded-lg">
                <svg class="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path>
                </svg>
              </div>
              <div>
                <p class="font-semibold text-gray-900">Assistants</p>
                <p class="text-sm text-gray-600">Tous les bots</p>
              </div>
            </div>
          </button>

          <button
            @click="$router.push('/admin/emails')"
            class="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition text-left"
          >
            <div class="flex items-center gap-4">
              <div class="bg-teal-100 p-3 rounded-lg">
                <svg class="w-6 h-6 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                </svg>
              </div>
              <div>
                <p class="font-semibold text-gray-900">Emails</p>
                <p class="text-sm text-gray-600">Historique</p>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { adminApi, type GlobalStats } from '@/api';

// State
const loading = ref(true);
const error = ref<string | null>(null);
const stats = ref<GlobalStats | null>(null);

// Methods
async function loadStats() {
  loading.value = true;
  error.value = null;

  try {
    const response = await adminApi.getGlobalStats();

    if (response.success && response.data) {
      stats.value = response.data;
    } else {
      error.value = response.error || 'Erreur lors du chargement des statistiques';
    }
  } catch (err: any) {
    error.value = err.message || 'Erreur lors du chargement';
  } finally {
    loading.value = false;
  }
}

function refresh() {
  loadStats();
}

function getUserInitials(user: any): string {
  return `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
}

function getPlanLabel(plan: string): string {
  const labels: Record<string, string> = {
    free: 'Gratuit',
    basic: 'Basic',
    pro: 'Pro'
  };
  return labels[plan] || plan;
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short'
  });
}

// Lifecycle
onMounted(() => {
  loadStats();
});
</script>


<template>
  <ModernLayout
    page-title="Administration"
    page-subtitle="Vue d'ensemble de la plateforme"
    show-back-button
  >

    <div class="space-y-8">
      <!-- Loading State -->
      <div v-if="loading" class="text-center py-20">
        <div class="inline-block animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-[#9c1ffb]"></div>
        <p class="text-gray-600 mt-6 font-medium text-lg">Chargement des statistiques...</p>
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

      <!-- Content -->
      <div v-else-if="stats" class="space-y-8">
        <!-- Stats Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <StatCard
            title="Utilisateurs"
            :value="stats.stats.users"
            :icon="UsersIcon"
            color="blue"
          />
          <StatCard
            title="Entreprises"
            :value="stats.stats.companies"
            :icon="CompaniesIcon"
            color="green"
          />
          <StatCard
            title="Assistants"
            :value="stats.stats.assistants"
            :icon="AssistantsIcon"
            color="purple"
          />
          <StatCard
            title="Conversations"
            :value="stats.stats.conversations"
            :icon="ConversationsIcon"
            color="orange"
          />
          <StatCard
            title="Messages"
            :value="stats.stats.messages"
            :icon="MessagesIcon"
            color="pink"
          />
          <StatCard
            title="Abonnements actifs"
            :value="stats.stats.activeSubscriptions"
            :icon="SubscriptionsIcon"
            color="indigo"
          />
        </div>

        <!-- Abonnements par plan -->
        <div class="bg-white rounded-2xl shadow-lg p-8">
          <h2 class="text-2xl font-bold text-gray-900 mb-6">Abonnements par plan</h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div v-for="plan in stats.subscriptionsByPlan" :key="plan._id" class="bg-gradient-to-br from-gray-50 to-white border-2 border-gray-100 rounded-2xl p-6 hover:shadow-xl hover:border-[#9c1ffb] transition-all duration-300">
              <p class="text-sm font-medium text-gray-600 mb-2">{{ getPlanLabel(plan._id) }}</p>
              <p class="text-3xl font-bold text-gray-900">{{ plan.count }}</p>
            </div>
          </div>
        </div>

        <!-- 2 colonnes -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Derniers utilisateurs -->
          <div class="bg-white rounded-2xl shadow-lg p-8">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-2xl font-bold text-gray-900">Dernières inscriptions</h2>
              <button
                @click="$router.push('/admin/users')"
                class="text-[#9c1ffb] hover:text-purple-700 text-sm font-semibold flex items-center gap-2 transition"
              >
                Voir tout
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                </svg>
              </button>
            </div>
            <div class="space-y-3">
              <div
                v-for="user in stats.recentUsers"
                :key="user._id"
                class="flex items-center gap-4 p-4 hover:bg-gray-50 rounded-xl transition cursor-pointer border-2 border-transparent hover:border-[#9c1ffb]/20"
                @click="$router.push(`/admin/users/${user._id}`)"
              >
                <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 text-white flex items-center justify-center font-bold text-lg shadow-md">
                  {{ getUserInitials(user) }}
                </div>
                <div class="flex-1 min-w-0">
                  <p class="font-bold text-gray-900 truncate">
                    {{ user.firstName }} {{ user.lastName }}
                  </p>
                  <p class="text-sm text-gray-600 truncate">{{ user.email }}</p>
                </div>
                <div class="text-xs text-gray-500 font-medium">
                  {{ formatDate(user.createdAt) }}
                </div>
              </div>
            </div>
          </div>

          <!-- Assistants les plus actifs -->
          <div class="bg-white rounded-2xl shadow-lg p-8">
            <h2 class="text-2xl font-bold text-gray-900 mb-6">Assistants les plus actifs</h2>
            <div class="space-y-3">
              <div
                v-for="assistant in stats.topAssistants"
                :key="assistant._id"
                class="flex items-center gap-4 p-4 hover:bg-gray-50 rounded-xl transition border-2 border-transparent hover:border-purple-200"
              >
                <div class="flex-1">
                  <p class="font-bold text-gray-900">{{ assistant.name }}</p>
                  <p class="text-sm text-gray-600">{{ assistant.company.name }}</p>
                </div>
                <div class="text-right">
                  <p class="text-sm font-bold text-gray-900">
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
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <button
            @click="$router.push('/admin/users')"
            class="group relative overflow-hidden bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 border-2 border-transparent hover:border-blue-500 text-left"
          >
            <div class="flex items-center gap-4">
              <div class="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-md">
                <svg class="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path>
                </svg>
              </div>
              <div>
                <h3 class="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition">Utilisateurs</h3>
                <p class="text-sm text-gray-500">Gérer les comptes</p>
              </div>
            </div>
          </button>

          <button
            @click="$router.push('/admin/companies')"
            class="group relative overflow-hidden bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 border-2 border-transparent hover:border-green-500 text-left"
          >
            <div class="flex items-center gap-4">
              <div class="w-14 h-14 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-md">
                <svg class="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
                </svg>
              </div>
              <div>
                <h3 class="text-lg font-bold text-gray-900 group-hover:text-green-600 transition">Entreprises</h3>
                <p class="text-sm text-gray-500">Abonnements</p>
              </div>
            </div>
          </button>

          <button
            @click="$router.push('/admin/plans')"
            class="group relative overflow-hidden bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 border-2 border-transparent hover:border-purple-500 text-left"
          >
            <div class="flex items-center gap-4">
              <div class="w-14 h-14 rounded-xl bg-gradient-to-br from-[#9c1ffb] to-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-md">
                <svg class="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path>
                </svg>
              </div>
              <div>
                <h3 class="text-lg font-bold text-gray-900 group-hover:text-[#9c1ffb] transition">Plans</h3>
                <p class="text-sm text-gray-500">Créer, modifier</p>
              </div>
            </div>
          </button>

          <button
            @click="$router.push('/admin/orders')"
            class="group relative overflow-hidden bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 border-2 border-transparent hover:border-pink-500 text-left"
          >
            <div class="flex items-center gap-4">
              <div class="w-14 h-14 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-md">
                <svg class="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
                </svg>
              </div>
              <div>
                <h3 class="text-lg font-bold text-gray-900 group-hover:text-pink-600 transition">Commandes</h3>
                <p class="text-sm text-gray-500">Voir toutes</p>
              </div>
            </div>
          </button>

          <button
            @click="$router.push('/admin/assistants')"
            class="group relative overflow-hidden bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 border-2 border-transparent hover:border-orange-500 text-left"
          >
            <div class="flex items-center gap-4">
              <div class="w-14 h-14 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-md">
                <svg class="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path>
                </svg>
              </div>
              <div>
                <h3 class="text-lg font-bold text-gray-900 group-hover:text-orange-600 transition">Assistants</h3>
                <p class="text-sm text-gray-500">Tous les bots</p>
              </div>
            </div>
          </button>

          <button
            @click="$router.push('/admin/emails')"
            class="group relative overflow-hidden bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 border-2 border-transparent hover:border-teal-500 text-left"
          >
            <div class="flex items-center gap-4">
              <div class="w-14 h-14 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-md">
                <svg class="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                </svg>
              </div>
              <div>
                <h3 class="text-lg font-bold text-gray-900 group-hover:text-teal-600 transition">Emails</h3>
                <p class="text-sm text-gray-500">Historique</p>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  </ModernLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, h } from 'vue';
import { adminApi, type GlobalStats } from '@/api';
import ModernLayout from '@/components/layout/ModernLayout.vue';
import StatCard from '@/components/common/StatCard.vue';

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

// Icônes pour les StatCards
const UsersIcon = () => h('svg', { class: 'w-7 h-7', fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' })
]);

const CompaniesIcon = () => h('svg', { class: 'w-7 h-7', fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' })
]);

const AssistantsIcon = () => h('svg', { class: 'w-7 h-7', fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' })
]);

const ConversationsIcon = () => h('svg', { class: 'w-7 h-7', fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z' })
]);

const MessagesIcon = () => h('svg', { class: 'w-7 h-7', fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z' })
]);

const SubscriptionsIcon = () => h('svg', { class: 'w-7 h-7', fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' })
]);

// Lifecycle
onMounted(() => {
  loadStats();
});
</script>


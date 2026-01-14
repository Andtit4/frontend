<template>
  <ModernLayout
    page-title="Dashboard"
    :page-subtitle="`Bienvenue, ${authStore.userFullName} 👋`"
  >
    <!-- Stats Cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <StatCard
        title="Total Assistants"
        :value="assistantsStore.assistantCount"
        :icon="AssistantsIcon"
        color="purple"
        :variation="6"
      />
      <StatCard
        title="Assistants Publiés"
        :value="assistantsStore.publishedAssistants.length"
        :icon="PublishedIcon"
        color="green"
        :variation="12"
      />
      <StatCard
        title="Total Conversations"
        :value="totalConversations"
        :icon="ConversationsIcon"
        color="blue"
        :variation="8"
      />
      <StatCard
        title="Leads Générés"
        :value="243"
        :icon="LeadsIcon"
        color="orange"
        :variation="15"
      />
    </div>

    <!-- Quick Actions -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <button
        @click="$router.push('/assistants/new')"
        class="group relative overflow-hidden bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 border-2 border-transparent hover:border-[#9c1ffb]"
      >
        <div class="flex items-center gap-4">
          <div class="w-14 h-14 rounded-xl bg-gradient-to-br from-[#9c1ffb] to-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform">
            <svg class="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
            </svg>
          </div>
          <div class="text-left">
            <h3 class="text-lg font-bold text-gray-900 group-hover:text-[#9c1ffb] transition">Créer un Assistant</h3>
            <p class="text-sm text-gray-500">Nouveau chatbot IA</p>
          </div>
        </div>
      </button>

      <button
        @click="$router.push('/leads')"
        class="group relative overflow-hidden bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 border-2 border-transparent hover:border-green-500"
      >
        <div class="flex items-center gap-4">
          <div class="w-14 h-14 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
            <svg class="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
            </svg>
          </div>
          <div class="text-left">
            <h3 class="text-lg font-bold text-gray-900 group-hover:text-green-600 transition">Voir mes Leads</h3>
            <p class="text-sm text-gray-500">Gérer les contacts</p>
          </div>
        </div>
      </button>

      <button
        @click="$router.push('/orders')"
        class="group relative overflow-hidden bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 border-2 border-transparent hover:border-blue-500"
      >
        <div class="flex items-center gap-4">
          <div class="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center group-hover:scale-110 transition-transform">
            <svg class="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
            </svg>
          </div>
          <div class="text-left">
            <h3 class="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition">Mes Commandes</h3>
            <p class="text-sm text-gray-500">Voir l'historique</p>
          </div>
        </div>
      </button>
    </div>

    <!-- Assistants Section -->
    <div class="bg-white rounded-2xl shadow-lg p-8">
      <div class="flex justify-between items-center mb-6">
        <div>
          <h2 class="text-2xl font-bold text-gray-900">Mes Assistants</h2>
          <p class="text-gray-500 text-sm mt-1">Gérez tous vos chatbots IA</p>
        </div>
        <button
          @click="$router.push('/assistants/new')"
          class="bg-gradient-to-r from-[#9c1ffb] to-purple-600 hover:from-[#8a1ae0] hover:to-purple-700 text-white font-semibold px-6 py-3 rounded-xl transition shadow-lg shadow-purple-500/30 flex items-center gap-2"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
          </svg>
          Créer un assistant
        </button>
      </div>

      <!-- Loading -->
      <div v-if="assistantsStore.loading" class="text-center py-20">
        <div class="inline-block animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-[#9c1ffb]"></div>
        <p class="text-gray-600 mt-4 font-medium">Chargement...</p>
      </div>

      <!-- Empty State -->
      <div v-else-if="assistantsStore.assistantCount === 0" class="text-center py-20">
        <div class="w-24 h-24 mx-auto bg-gradient-to-br from-[#9c1ffb]/10 to-purple-100 rounded-full flex items-center justify-center mb-6">
          <svg class="w-12 h-12 text-[#9c1ffb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
          </svg>
        </div>
        <p class="text-2xl font-bold text-gray-900 mb-3">Aucun assistant pour le moment</p>
        <p class="text-gray-500 mb-6">Créez votre premier assistant IA en quelques clics</p>
        <button
          @click="$router.push('/assistants/new')"
          class="bg-gradient-to-r from-[#9c1ffb] to-purple-600 hover:from-[#8a1ae0] hover:to-purple-700 text-white font-semibold px-8 py-4 rounded-xl transition shadow-lg shadow-purple-500/30"
        >
          Créer votre premier assistant
        </button>
      </div>

      <!-- Assistants Grid -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="assistant in assistantsStore.assistants"
          :key="assistant._id"
          class="group relative bg-gradient-to-br from-gray-50 to-white border-2 border-gray-100 rounded-2xl p-6 hover:shadow-xl hover:border-[#9c1ffb] transition-all duration-300"
        >
          <!-- Header -->
          <div class="flex items-start gap-4 mb-4">
            <!-- Profile Image or Initials -->
            <div v-if="assistant.profileImage" class="w-16 h-16 rounded-2xl overflow-hidden border-2 shadow-md" :style="{ borderColor: assistant.config.primaryColor }">
              <img 
                :src="`http://72.60.124.186:6010${assistant.profileImage}`" 
                :alt="assistant.name"
                class="w-full h-full object-cover"
              />
            </div>
            <div v-else class="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-md" :style="{ backgroundColor: assistant.config.primaryColor || '#9c1ffb' }">
              {{ assistant.name.substring(0, 2).toUpperCase() }}
            </div>

            <!-- Info -->
            <div class="flex-1 min-w-0">
              <h3 class="font-bold text-gray-900 text-lg mb-1 truncate">{{ assistant.name }}</h3>
              <span class="inline-block text-xs px-3 py-1 rounded-full bg-[#9c1ffb]/10 text-[#9c1ffb] font-medium">
                {{ getDomainLabel(assistant.domain) }}
              </span>
            </div>

            <!-- Status Badge -->
            <span v-if="assistant.isPublished" class="flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded-lg text-xs font-semibold">
              <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
              </svg>
              Publié
            </span>
            <span v-else class="flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-700 rounded-lg text-xs font-semibold">
              <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd" />
              </svg>
              Brouillon
            </span>
          </div>

          <!-- Description -->
          <p class="text-gray-600 text-sm mb-4 line-clamp-2 h-10">
            {{ assistant.description || 'Aucune description' }}
          </p>

          <!-- Stats -->
          <div class="flex items-center gap-4 mb-4 text-sm">
            <div class="flex items-center gap-1 text-gray-500">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
              </svg>
              <span class="font-medium">{{ assistant.totalConversations }}</span>
            </div>
            <div class="h-4 w-px bg-gray-300"></div>
            <div class="flex items-center gap-1 text-gray-500">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
              </svg>
              <span class="font-medium">{{ assistant.totalMessages || 0 }}</span>
            </div>
          </div>

          <!-- Actions -->
          <div class="space-y-2">
            <div class="grid grid-cols-2 gap-2">
              <button
                @click="$router.push(`/assistants/${assistant._id}/edit`)"
                class="flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2.5 px-4 rounded-xl transition text-sm"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                </svg>
                Modifier
              </button>
              
              <button
                @click="$router.push(`/assistants/${assistant._id}/integration`)"
                class="flex items-center justify-center gap-2 bg-[#9c1ffb] hover:bg-purple-700 text-white font-medium py-2.5 px-4 rounded-xl transition text-sm shadow-md shadow-purple-500/30"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path>
                </svg>
                Intégrer
              </button>
            </div>

            <div class="grid grid-cols-3 gap-2">
              <!-- Bouton dynamique selon le domaine -->
              <button
                v-if="assistant.domain === 'sales'"
                @click="$router.push(`/assistants/${assistant._id}/products`)"
                class="flex items-center justify-center gap-1 bg-orange-50 hover:bg-orange-100 text-orange-600 font-medium py-2 px-3 rounded-xl transition text-xs"
              >
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
                </svg>
                Produits
              </button>
              <button
                v-else-if="assistant.domain === 'customer-support' || assistant.domain === 'education'"
                @click="$router.push(`/assistants/${assistant._id}/knowledge-base`)"
                class="flex items-center justify-center gap-1 bg-teal-50 hover:bg-teal-100 text-teal-600 font-medium py-2 px-3 rounded-xl transition text-xs"
              >
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                </svg>
                Docs
              </button>

              <button
                @click="$router.push(`/assistants/${assistant._id}/analytics`)"
                class="flex items-center justify-center gap-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-medium py-2 px-3 rounded-xl transition text-xs"
              >
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                </svg>
                Stats
              </button>

              <button
                @click="$router.push(`/assistants/${assistant._id}/conversations`)"
                class="flex items-center justify-center gap-1 bg-purple-50 hover:bg-purple-100 text-purple-600 font-medium py-2 px-3 rounded-xl transition text-xs"
              >
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
                </svg>
                Chat
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </ModernLayout>
</template>

<script setup lang="ts">
import { onMounted, computed, h } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useAssistantsStore } from '@/stores/assistants';
import { AssistantDomain } from '@/api';
import ModernLayout from '@/components/layout/ModernLayout.vue';
import StatCard from '@/components/common/StatCard.vue';

const authStore = useAuthStore();
const assistantsStore = useAssistantsStore();

const totalConversations = computed(() => {
  return assistantsStore.assistants.reduce(
    (total, assistant) => total + assistant.totalConversations,
    0
  );
});

function getDomainLabel(domain: AssistantDomain): string {
  const labels = {
    [AssistantDomain.CUSTOMER_SUPPORT]: 'Support',
    [AssistantDomain.SALES]: 'Ventes',
    [AssistantDomain.TECHNICAL]: 'Technique',
    [AssistantDomain.EDUCATION]: 'Éducation',
  };
  return labels[domain] || domain;
}

// Icônes pour les StatCards
const AssistantsIcon = () => h('svg', { class: 'w-7 h-7', fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' })
]);

const PublishedIcon = () => h('svg', { class: 'w-7 h-7', fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M5 13l4 4L19 7' })
]);

const ConversationsIcon = () => h('svg', { class: 'w-7 h-7', fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z' })
]);

const LeadsIcon = () => h('svg', { class: 'w-7 h-7', fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z' })
]);

onMounted(async () => {
  await assistantsStore.fetchAssistants();
});
</script>

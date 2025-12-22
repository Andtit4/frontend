<template>
  <div class="min-h-screen bg-gray-50">
    <div class="max-w-7xl mx-auto px-4 py-8">
      <!-- Header -->
      <div class="mb-8">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-4xl font-bold text-gray-900">Tableau de bord</h1>
            <p class="text-gray-600 mt-2">Bienvenue, {{ authStore.userFullName }} 👋</p>
          </div>
          <div class="flex items-center gap-4">
            <button
              @click="$router.push('/leads')"
              class="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 transition shadow-md"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
              </svg>
              <span class="font-medium">Mes Leads</span>
            </button>
            <button
              @click="$router.push('/orders')"
              class="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:from-blue-700 hover:to-cyan-700 transition shadow-md"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
              </svg>
              <span class="font-medium">Mes Commandes</span>
            </button>
            <button
              v-if="isAdmin"
              @click="$router.push('/admin')"
              class="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 transition shadow-md"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
              </svg>
              <span class="font-medium">Administration</span>
            </button>
            <button
              @click="$router.push('/profile')"
              class="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
            >
              <svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
              </svg>
              <span class="text-gray-700 font-medium">Mon profil</span>
            </button>
            <button
              @click="handleLogout"
              class="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 transition"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
              </svg>
              <span class="font-medium">Déconnexion</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div class="bg-white rounded-xl shadow-lg p-6">
          <div class="flex items-center">
            <div class="bg-blue-100 rounded-full p-4 mr-4">
              <svg class="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
              </svg>
            </div>
            <div>
              <div class="text-3xl font-bold text-gray-900">
                {{ assistantsStore.assistantCount }}
              </div>
              <div class="text-gray-600">Assistants créés</div>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-lg p-6">
          <div class="flex items-center">
            <div class="bg-green-100 rounded-full p-4 mr-4">
              <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
              </svg>
            </div>
            <div>
              <div class="text-3xl font-bold text-gray-900">
                {{ assistantsStore.publishedAssistants.length }}
              </div>
              <div class="text-gray-600">Assistants publiés</div>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-lg p-6">
          <div class="flex items-center">
            <div class="bg-purple-100 rounded-full p-4 mr-4">
              <svg class="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
              </svg>
            </div>
            <div>
              <div class="text-3xl font-bold text-gray-900">
                {{ totalConversations }}
              </div>
              <div class="text-gray-600">Conversations</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Assistants Section -->
      <div class="bg-white rounded-xl shadow-lg p-6">
        <div class="flex justify-between items-center mb-6">
          <h2 class="text-2xl font-bold text-gray-900">Mes Assistants</h2>
          <button
            @click="$router.push('/assistants/new')"
            class="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg transition flex items-center gap-2"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
            </svg>
            Créer un assistant
          </button>
        </div>

        <!-- Loading -->
        <div v-if="assistantsStore.loading" class="text-center py-12">
          <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p class="text-gray-600 mt-4">Chargement...</p>
        </div>

        <!-- Empty State -->
        <div v-else-if="assistantsStore.assistantCount === 0" class="text-center py-12">
          <svg class="w-24 h-24 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
          </svg>
          <p class="text-xl font-semibold text-gray-600 mb-4">Aucun assistant pour le moment</p>
          <button
            @click="$router.push('/assistants/new')"
            class="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3 rounded-lg transition"
          >
            Créer votre premier assistant
          </button>
        </div>

        <!-- Assistants List -->
        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            v-for="assistant in assistantsStore.assistants"
            :key="assistant._id"
            class="border border-gray-200 rounded-xl p-6 hover:shadow-xl transition"
          >
            <div class="flex items-center justify-between mb-4">
              <div class="flex items-center">
                <!-- Profile Image or Initials -->
                <div v-if="assistant.profileImage" class="w-12 h-12 rounded-full overflow-hidden border-2" :style="{ borderColor: assistant.config.primaryColor }">
                  <img 
                    :src="`http://72.60.124.186:6010${assistant.profileImage}`" 
                    :alt="assistant.name"
                    class="w-full h-full object-cover"
                  />
                </div>
                <div v-else class="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg" :style="{ backgroundColor: assistant.config.primaryColor }">
                  {{ assistant.name.substring(0, 2).toUpperCase() }}
                </div>
                <div class="ml-3">
                  <h3 class="font-bold text-gray-900">{{ assistant.name }}</h3>
                  <span class="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-800">
                    {{ getDomainLabel(assistant.domain) }}
                  </span>
                </div>
              </div>
            </div>

            <p class="text-gray-600 text-sm mb-4">
              {{ assistant.description || 'Aucune description' }}
            </p>

            <div class="flex items-center justify-between text-sm mb-4">
              <span v-if="assistant.isPublished" class="px-3 py-1 bg-green-100 text-green-800 rounded-full">
                Publié
              </span>
              <span v-else class="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full">
                Brouillon
              </span>

              <span class="text-gray-500">
                {{ assistant.totalConversations }} conversations
              </span>
            </div>

            <!-- Actions -->
            <div class="space-y-2">
              <div class="flex gap-2">
                <button
                  @click="$router.push(`/assistants/${assistant._id}/edit`)"
                  class="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2 px-4 rounded-lg transition text-sm"
                >
                  Modifier
                </button>
                <!-- Bouton dynamique selon le domaine -->
                <button
                  v-if="assistant.domain === 'sales'"
                  @click="$router.push(`/assistants/${assistant._id}/products`)"
                  class="flex-1 bg-orange-100 hover:bg-orange-200 text-orange-700 font-medium py-2 px-4 rounded-lg transition text-sm"
                >
                  Produits
                </button>
                <button
                  v-else-if="assistant.domain === 'customer-support' || assistant.domain === 'education'"
                  @click="$router.push(`/assistants/${assistant._id}/knowledge-base`)"
                  class="flex-1 bg-teal-100 hover:bg-teal-200 text-teal-700 font-medium py-2 px-4 rounded-lg transition text-sm"
                >
                  Base de connaissances
                </button>
                <button
                  @click="$router.push(`/assistants/${assistant._id}/integration`)"
                  class="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition text-sm"
                >
                  Intégrer
                </button>
              </div>
              <div class="flex gap-2">
                <button
                  @click="$router.push(`/assistants/${assistant._id}/analytics`)"
                  class="flex-1 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 font-medium py-2 px-4 rounded-lg transition text-sm"
                >
                  Statistiques
                </button>
                <button
                  @click="$router.push(`/assistants/${assistant._id}/conversations`)"
                  class="flex-1 bg-purple-100 hover:bg-purple-200 text-purple-700 font-medium py-2 px-4 rounded-lg transition text-sm"
                >
                  Conversations
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Logout Button -->
      <div class="mt-8 text-center">
        <button
          @click="authStore.logout()"
          class="text-gray-600 hover:text-gray-900 font-medium"
        >
          Déconnexion
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, computed } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useAssistantsStore } from '@/stores/assistants';
import { AssistantDomain } from '@/api';

const authStore = useAuthStore();
const assistantsStore = useAssistantsStore();

const isAdmin = computed(() => {
  return authStore.user?.role === 'admin' || authStore.user?.role === 'super_admin';
});

function handleLogout() {
  authStore.logout();
}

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

onMounted(async () => {
  await assistantsStore.fetchAssistants();
});
</script>

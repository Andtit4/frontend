<template>
  <ModernLayout
    page-title="Gestion des Assistants"
    page-subtitle="Vue d'ensemble et gestion de tous les assistants créés par les utilisateurs"
    show-back-button
  >
    <div class="space-y-8">
      <!-- Filters -->
      <div class="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
        <div class="flex items-center gap-3 mb-6">
          <h3 class="text-xl font-bold text-gray-900">Filtres et recherche</h3>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-bold text-gray-900 mb-2">Rechercher</label>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Nom, description..."
              class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white"
              @input="debouncedSearch"
            />
          </div>
          <div>
            <label class="block text-sm font-bold text-gray-900 mb-2">Entreprise</label>
            <input
              v-model="companyIdFilter"
              type="text"
              placeholder="ID de l'entreprise"
              class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white"
              @input="debouncedSearch"
            />
          </div>
          <div>
            <label class="block text-sm font-bold text-gray-900 mb-2">Utilisateur</label>
            <input
              v-model="userIdFilter"
              type="text"
              placeholder="ID de l'utilisateur"
              class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white"
              @input="debouncedSearch"
            />
          </div>
        </div>
      </div>

      <!-- Error Display -->
      <div v-if="error" class="bg-red-50 border-2 border-red-200 rounded-2xl p-6">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
            <svg class="w-6 h-6 text-red-600" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
            </svg>
          </div>
          <p class="text-red-900 font-bold">{{ error }}</p>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="text-center py-20">
        <div class="inline-block animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-[#9c1ffb]"></div>
        <p class="text-gray-600 mt-6 font-medium text-lg">Chargement des assistants...</p>
      </div>

      <!-- Assistants Table -->
      <div v-else-if="assistants.length > 0" class="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gradient-to-r from-gray-50 to-gray-100">
              <tr>
                <th class="px-6 py-4 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">Assistant</th>
                <th class="px-6 py-4 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">Entreprise</th>
                <th class="px-6 py-4 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">Créé par</th>
                <th class="px-6 py-4 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">Statut</th>
                <th class="px-6 py-4 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">Publié</th>
                <th class="px-6 py-4 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">Date</th>
                <th class="px-6 py-4 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="assistant in assistants" :key="assistant._id" class="hover:bg-gray-50 transition-colors">
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-base font-bold text-gray-900">{{ assistant.name }}</div>
                  <div class="text-sm text-gray-500 truncate max-w-xs">{{ assistant.description || 'Aucune description' }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm font-medium text-gray-900">{{ assistant.company?.name || 'N/A' }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm font-medium text-gray-900">
                    {{ assistant.createdBy ? `${assistant.createdBy.firstName} ${assistant.createdBy.lastName}` : 'N/A' }}
                  </div>
                  <div class="text-xs text-gray-500">{{ assistant.createdBy?.email }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span
                    :class="{
                      'bg-green-100 text-green-700': assistant.isActive,
                      'bg-red-100 text-red-700': !assistant.isActive
                    }"
                    class="px-3 py-1.5 inline-flex text-xs font-bold rounded-xl"
                  >
                    {{ assistant.isActive ? 'Actif' : 'Inactif' }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span
                    :class="{
                      'bg-blue-100 text-blue-700': assistant.isPublished,
                      'bg-gray-100 text-gray-700': !assistant.isPublished
                    }"
                    class="px-3 py-1.5 inline-flex text-xs font-bold rounded-xl"
                  >
                    {{ assistant.isPublished ? 'Publié' : 'Privé' }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-medium">
                  {{ formatDate(assistant.createdAt) }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="flex items-center gap-2">
                    <button
                      @click="$router.push(`/admin/assistants/${assistant._id}/details`)"
                      class="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-lg transition text-xs"
                    >
                      Détails
                    </button>
                    <button
                      @click="toggleStatus(assistant)"
                      :class="{
                        'bg-green-50 hover:bg-green-100 text-green-700': !assistant.isActive,
                        'bg-orange-50 hover:bg-orange-100 text-orange-700': assistant.isActive
                      }"
                      class="px-3 py-1.5 font-bold rounded-lg transition text-xs"
                    >
                      {{ assistant.isActive ? 'Désactiver' : 'Activer' }}
                    </button>
                    <button
                      @click="deleteAssistant(assistant)"
                      class="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 font-bold rounded-lg transition text-xs"
                    >
                      Supprimer
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div v-if="totalPages > 1" class="flex justify-center gap-3 py-6">
          <button
            v-for="page in totalPages"
            :key="page"
            @click="changePage(page)"
            :class="page === currentPage ? 'bg-gradient-to-r from-[#9c1ffb] to-purple-600 text-white shadow-2xl scale-110' : 'bg-white text-gray-700 hover:bg-gray-50'"
            class="px-6 py-3 rounded-xl border-2 font-bold transition-all duration-300 hover:scale-105"
          >
            {{ page }}
          </button>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="bg-white rounded-2xl shadow-xl border border-gray-100 p-20 text-center">
        <div class="w-32 h-32 mx-auto bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center mb-8">
          <svg class="w-16 h-16 text-[#9c1ffb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
          </svg>
        </div>
        <h3 class="text-3xl font-bold text-gray-900 mb-4">Aucun assistant trouvé</h3>
        <p class="text-gray-600 text-lg">Aucun assistant ne correspond à vos critères de recherche</p>
      </div>
    </div>
  </ModernLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { adminApi } from '@/api';
import type { Assistant } from '@/api/assistants.api';
import ModernLayout from '@/components/layout/ModernLayout.vue';

interface PopulatedAssistant extends Omit<Assistant, 'company' | 'createdBy'> {
  company?: { _id: string; name: string };
  createdBy?: { _id: string; firstName: string; lastName: string; email: string };
}

// State
const loading = ref(true);
const error = ref<string | null>(null);
const assistants = ref<PopulatedAssistant[]>([]);
const currentPage = ref(1);
const totalPages = ref(1);
const totalAssistants = ref(0);
const searchQuery = ref('');
const companyIdFilter = ref('');
const userIdFilter = ref('');

let searchTimeout: number | null = null;

// Methods
async function loadAssistants() {
  loading.value = true;
  error.value = null;

  try {
    const params: any = {
      page: currentPage.value,
      limit: 10,
    };

    if (searchQuery.value) params.search = searchQuery.value;
    if (companyIdFilter.value) params.companyId = companyIdFilter.value;
    if (userIdFilter.value) params.userId = userIdFilter.value;

    const response = await adminApi.getAssistantsAdmin(params);

    if (response.success && response.data) {
      // Le backend retourne { assistants, pagination }
      assistants.value = (response.data.assistants || []) as PopulatedAssistant[];
      totalPages.value = response.data.pagination?.pages || 1;
      totalAssistants.value = response.data.pagination?.total || 0;
      currentPage.value = response.data.pagination?.page || 1;
    } else {
      error.value = response.error || 'Erreur lors du chargement';
    }
  } catch (err: any) {
    error.value = err.message || 'Erreur lors du chargement';
  } finally {
    loading.value = false;
  }
}

function debouncedSearch() {
  if (searchTimeout) clearTimeout(searchTimeout);
  searchTimeout = window.setTimeout(() => {
    currentPage.value = 1;
    loadAssistants();
  }, 500);
}

async function changePage(page: number) {
  if (page < 1 || page > totalPages.value) return;
  currentPage.value = page;
  await loadAssistants();
}

async function toggleStatus(assistant: PopulatedAssistant) {
  if (!confirm(`Voulez-vous vraiment ${assistant.isActive ? 'désactiver' : 'activer'} cet assistant ?`)) {
    return;
  }

  try {
    const response = await adminApi.updateAssistantStatus(assistant._id, !assistant.isActive);
    if (response.success) {
      alert('Statut modifié avec succès');
      await loadAssistants();
    } else {
      alert('Erreur: ' + (response.error || 'Erreur inconnue'));
    }
  } catch (err: any) {
    alert('Erreur: ' + err.message);
  }
}

async function deleteAssistant(assistant: PopulatedAssistant) {
  if (!confirm(`Voulez-vous vraiment SUPPRIMER définitivement l'assistant "${assistant.name}" ?\n\nCette action est irréversible et supprimera également toutes les conversations associées.`)) {
    return;
  }

  try {
    const response = await adminApi.deleteAssistant(assistant._id);
    if (response.success) {
      alert('Assistant supprimé avec succès');
      await loadAssistants();
    } else {
      alert('Erreur: ' + (response.error || 'Erreur inconnue'));
    }
  } catch (err: any) {
    alert('Erreur: ' + err.message);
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

// Lifecycle
onMounted(() => {
  loadAssistants();
});
</script>









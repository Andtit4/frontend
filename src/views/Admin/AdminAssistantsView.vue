<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-7xl mx-auto px-4">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-2">Gestion des Assistants</h1>
        <p class="text-gray-600">Vue d'ensemble et gestion de tous les assistants créés par les utilisateurs</p>
      </div>

      <!-- Filters -->
      <div class="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">Rechercher</label>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Nom, description..."
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              @input="debouncedSearch"
            />
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">Entreprise</label>
            <input
              v-model="companyIdFilter"
              type="text"
              placeholder="ID de l'entreprise"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              @input="debouncedSearch"
            />
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">Utilisateur</label>
            <input
              v-model="userIdFilter"
              type="text"
              placeholder="ID de l'utilisateur"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              @input="debouncedSearch"
            />
          </div>
        </div>
      </div>

      <!-- Error Display -->
      <div v-if="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-6" role="alert">
        <strong class="font-bold">Erreur:</strong>
        <span class="block sm:inline">{{ error }}</span>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p class="text-gray-600 mt-4">Chargement des assistants...</p>
      </div>

      <!-- Assistants Table -->
      <div v-else-if="assistants.length > 0" class="bg-white rounded-xl shadow-lg overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Assistant</th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Entreprise</th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Créé par</th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Statut</th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Publié</th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Date</th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="assistant in assistants" :key="assistant._id" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="flex items-center">
                    <div>
                      <div class="text-sm font-semibold text-gray-900">{{ assistant.name }}</div>
                      <div class="text-sm text-gray-500 truncate max-w-xs">{{ assistant.description }}</div>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm text-gray-900">{{ assistant.company?.name || 'N/A' }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm text-gray-900">
                    {{ assistant.createdBy ? `${assistant.createdBy.firstName} ${assistant.createdBy.lastName}` : 'N/A' }}
                  </div>
                  <div class="text-xs text-gray-500">{{ assistant.createdBy?.email }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span
                    :class="{
                      'bg-green-100 text-green-800': assistant.isActive,
                      'bg-red-100 text-red-800': !assistant.isActive
                    }"
                    class="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full"
                  >
                    {{ assistant.isActive ? 'Actif' : 'Inactif' }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span
                    :class="{
                      'bg-blue-100 text-blue-800': assistant.isPublished,
                      'bg-gray-100 text-gray-800': !assistant.isPublished
                    }"
                    class="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full"
                  >
                    {{ assistant.isPublished ? 'Publié' : 'Privé' }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {{ formatDate(assistant.createdAt) }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                  <button
                    @click="$router.push(`/admin/assistants/${assistant._id}/details`)"
                    class="text-blue-600 hover:text-blue-900 font-semibold"
                  >
                    Détails
                  </button>
                  <button
                    @click="toggleStatus(assistant)"
                    :class="{
                      'text-green-600 hover:text-green-900': !assistant.isActive,
                      'text-orange-600 hover:text-orange-900': assistant.isActive
                    }"
                    class="font-semibold"
                  >
                    {{ assistant.isActive ? 'Désactiver' : 'Activer' }}
                  </button>
                  <button
                    @click="deleteAssistant(assistant)"
                    class="text-red-600 hover:text-red-900 font-semibold"
                  >
                    Supprimer
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div v-if="totalPages > 1" class="bg-gray-50 px-6 py-4 flex items-center justify-between border-t border-gray-200">
          <div class="text-sm text-gray-700">
            Page {{ currentPage }} sur {{ totalPages }} ({{ totalAssistants }} assistant(s) au total)
          </div>
          <div class="flex gap-2">
            <button
              @click="changePage(currentPage - 1)"
              :disabled="currentPage === 1"
              :class="{ 'opacity-50 cursor-not-allowed': currentPage === 1 }"
              class="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Précédent
            </button>
            <button
              @click="changePage(currentPage + 1)"
              :disabled="currentPage === totalPages"
              :class="{ 'opacity-50 cursor-not-allowed': currentPage === totalPages }"
              class="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Suivant
            </button>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="bg-white rounded-xl shadow-lg p-8 text-center">
        <p class="text-gray-600 text-lg">Aucun assistant trouvé.</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { adminApi } from '@/api';
import type { Assistant } from '@/api/assistants.api';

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









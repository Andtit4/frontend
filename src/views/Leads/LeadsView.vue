<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-7xl mx-auto px-4">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900">Gestion des Leads</h1>
        <p class="text-gray-600 mt-2">Suivez vos prospects et optimisez vos conversions</p>
      </div>

      <!-- Stats Cards -->
      <div v-if="stats" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <div class="bg-white rounded-xl shadow-sm p-6">
          <p class="text-sm text-gray-600 mb-1">Total</p>
          <p class="text-2xl font-bold text-gray-900">{{ stats.total }}</p>
        </div>
        <div class="bg-blue-50 rounded-xl shadow-sm p-6">
          <p class="text-sm text-blue-600 font-medium mb-1">Nouveaux</p>
          <p class="text-2xl font-bold text-blue-900">{{ stats.new }}</p>
        </div>
        <div class="bg-yellow-50 rounded-xl shadow-sm p-6">
          <p class="text-sm text-yellow-600 font-medium mb-1">Contactés</p>
          <p class="text-2xl font-bold text-yellow-900">{{ stats.contacted }}</p>
        </div>
        <div class="bg-purple-50 rounded-xl shadow-sm p-6">
          <p class="text-sm text-purple-600 font-medium mb-1">Qualifiés</p>
          <p class="text-2xl font-bold text-purple-900">{{ stats.qualified }}</p>
        </div>
        <div class="bg-green-50 rounded-xl shadow-sm p-6">
          <p class="text-sm text-green-600 font-medium mb-1">Convertis</p>
          <p class="text-2xl font-bold text-green-900">{{ stats.converted }}</p>
        </div>
        <div class="bg-red-50 rounded-xl shadow-sm p-6">
          <p class="text-sm text-red-600 font-medium mb-1">Taux conversion</p>
          <p class="text-2xl font-bold text-red-900">{{ stats.conversionRate }}%</p>
        </div>
      </div>

      <!-- Filters -->
      <div class="bg-white rounded-xl shadow-sm p-4 mb-6">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Rechercher un lead..."
            class="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            @input="debouncedSearch"
          />
          <select
            v-model="statusFilter"
            class="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            @change="loadLeads"
          >
            <option value="">Tous les statuts</option>
            <option value="new">Nouveaux</option>
            <option value="contacted">Contactés</option>
            <option value="qualified">Qualifiés</option>
            <option value="converted">Convertis</option>
            <option value="lost">Perdus</option>
          </select>
          <select
            v-model="assistantFilter"
            class="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            @change="loadLeads"
          >
            <option value="">Tous les assistants</option>
            <option v-for="asst in assistants" :key="asst._id" :value="asst._id">
              {{ asst.name }}
            </option>
          </select>
          <button
            @click="resetFilters"
            class="bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium px-4 py-2 rounded-lg transition"
          >
            Réinitialiser
          </button>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p class="text-gray-600 mt-4">Chargement des leads...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
        {{ error }}
      </div>

      <!-- Leads Table -->
      <div v-else-if="leads.length > 0" class="bg-white rounded-xl shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Prospect</th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Contact</th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Intéressé par</th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Assistant</th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Statut</th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Date</th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="lead in leads" :key="lead._id" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="flex items-center">
                    <div class="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-semibold">
                      {{ getInitials(lead.name) }}
                    </div>
                    <div class="ml-3">
                      <div class="text-sm font-semibold text-gray-900">{{ lead.name }}</div>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <div class="text-sm">
                    <div v-if="lead.whatsapp" class="flex items-center gap-1 text-green-600">
                      <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                      </svg>
                      <a :href="`https://wa.me/${lead.whatsapp}`" target="_blank" class="hover:underline">{{ lead.whatsapp }}</a>
                    </div>
                    <div v-if="lead.email" class="text-gray-600">{{ lead.email }}</div>
                    <div v-if="lead.phone" class="text-gray-600">{{ lead.phone }}</div>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <div class="text-sm text-gray-900">{{ lead.interestedIn || 'Non spécifié' }}</div>
                  <div v-if="lead.message" class="text-xs text-gray-500 truncate max-w-xs">{{ lead.message }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm text-gray-900">{{ lead.assistant.name }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <select
                    :value="lead.status"
                    @change="updateLeadStatus(lead, $event)"
                    :class="getStatusColorClass(lead.status)"
                    class="px-3 py-1 text-xs font-semibold rounded-full border-0 focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="new">Nouveau</option>
                    <option value="contacted">Contacté</option>
                    <option value="qualified">Qualifié</option>
                    <option value="converted">Converti</option>
                    <option value="lost">Perdu</option>
                  </select>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {{ formatDate(lead.createdAt) }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                  <button
                    @click="viewLead(lead)"
                    class="text-blue-600 hover:text-blue-900 font-semibold"
                  >
                    Détails
                  </button>
                  <button
                    @click="deleteLead(lead)"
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
        <div v-if="pagination.pages > 1" class="bg-gray-50 px-6 py-4 flex items-center justify-between border-t">
          <div class="text-sm text-gray-700">
            Page {{ pagination.page }} sur {{ pagination.pages }} ({{ pagination.total }} lead(s))
          </div>
          <div class="flex gap-2">
            <button
              @click="changePage(pagination.page - 1)"
              :disabled="pagination.page === 1"
              :class="{ 'opacity-50 cursor-not-allowed': pagination.page === 1 }"
              class="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-semibold hover:bg-gray-50"
            >
              Précédent
            </button>
            <button
              @click="changePage(pagination.page + 1)"
              :disabled="pagination.page === pagination.pages"
              :class="{ 'opacity-50 cursor-not-allowed': pagination.page === pagination.pages }"
              class="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-semibold hover:bg-gray-50"
            >
              Suivant
            </button>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="bg-white rounded-xl shadow-sm p-12 text-center">
        <svg class="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
        </svg>
        <h3 class="text-xl font-semibold text-gray-900 mb-2">Aucun lead</h3>
        <p class="text-gray-600">Les prospects intéressés par vos produits apparaîtront ici</p>
      </div>

      <!-- Detail Modal -->
      <div v-if="selectedLead" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50" @click.self="closeDetailModal">
        <div class="bg-white rounded-xl shadow-2xl p-8 max-w-2xl w-full mx-4">
          <div class="flex justify-between items-start mb-6">
            <h3 class="text-2xl font-bold text-gray-900">Détails du lead</h3>
            <button @click="closeDetailModal" class="text-gray-400 hover:text-gray-600">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>

          <div class="space-y-4">
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Nom</label>
              <p class="text-gray-900">{{ selectedLead.name }}</p>
            </div>

            <div v-if="selectedLead.whatsapp || selectedLead.email || selectedLead.phone">
              <label class="block text-sm font-semibold text-gray-700 mb-1">Contact</label>
              <div class="space-y-1">
                <p v-if="selectedLead.whatsapp" class="text-gray-900">
                  <span class="font-medium">WhatsApp:</span>
                  <a :href="`https://wa.me/${selectedLead.whatsapp}`" target="_blank" class="text-green-600 hover:underline ml-2">
                    {{ selectedLead.whatsapp }}
                  </a>
                </p>
                <p v-if="selectedLead.email" class="text-gray-900">
                  <span class="font-medium">Email:</span> {{ selectedLead.email }}
                </p>
                <p v-if="selectedLead.phone" class="text-gray-900">
                  <span class="font-medium">Téléphone:</span> {{ selectedLead.phone }}
                </p>
              </div>
            </div>

            <div v-if="selectedLead.interestedIn">
              <label class="block text-sm font-semibold text-gray-700 mb-1">Intéressé par</label>
              <p class="text-gray-900">{{ selectedLead.interestedIn }}</p>
            </div>

            <div v-if="selectedLead.message">
              <label class="block text-sm font-semibold text-gray-700 mb-1">Message</label>
              <p class="text-gray-900 bg-gray-50 p-3 rounded-lg">{{ selectedLead.message }}</p>
            </div>

            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Assistant</label>
              <p class="text-gray-900">{{ selectedLead.assistant.name }}</p>
            </div>

            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Date de création</label>
              <p class="text-gray-900">{{ formatDate(selectedLead.createdAt) }}</p>
            </div>

            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-2">Notes internes</label>
              <textarea
                v-model="selectedLead.notes"
                rows="4"
                placeholder="Ajoutez des notes sur ce lead..."
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              ></textarea>
            </div>
          </div>

          <div class="mt-6 flex gap-3">
            <button
              @click="saveNotes"
              class="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg transition"
            >
              Enregistrer les notes
            </button>
            <button
              @click="closeDetailModal"
              class="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold px-6 py-3 rounded-lg transition"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { leadsApi, type Lead, type LeadsStats, LeadStatus } from '@/api/leads.api';
import { assistantsApi, type Assistant } from '@/api';

// State
const loading = ref(true);
const error = ref<string | null>(null);
const leads = ref<Lead[]>([]);
const stats = ref<LeadsStats | null>(null);
const assistants = ref<Assistant[]>([]);
const pagination = ref({
  page: 1,
  limit: 20,
  total: 0,
  pages: 0
});

const searchQuery = ref('');
const statusFilter = ref('');
const assistantFilter = ref('');

const selectedLead = ref<Lead | null>(null);

let searchTimeout: number | null = null;

// Methods
async function loadLeads() {
  loading.value = true;
  error.value = null;

  try {
    const response = await leadsApi.getLeads({
      page: pagination.value.page,
      limit: pagination.value.limit,
      search: searchQuery.value || undefined,
      status: statusFilter.value || undefined,
      assistantId: assistantFilter.value || undefined
    });

    if (response.success && response.data) {
      leads.value = response.data.leads;
      pagination.value = response.data.pagination;
    } else {
      error.value = response.error || 'Erreur lors du chargement';
    }
  } catch (err: any) {
    error.value = err.message || 'Erreur lors du chargement';
  } finally {
    loading.value = false;
  }
}

async function loadStats() {
  try {
    const response = await leadsApi.getStats(assistantFilter.value || undefined);
    if (response.success && response.data) {
      stats.value = response.data.stats;
    }
  } catch (err) {
    console.error('Erreur chargement stats:', err);
  }
}

async function loadAssistants() {
  try {
    const response = await assistantsApi.getAssistants();
    if (response.success && response.data) {
      assistants.value = response.data.assistants;
    }
  } catch (err) {
    console.error('Erreur chargement assistants:', err);
  }
}

function debouncedSearch() {
  if (searchTimeout) clearTimeout(searchTimeout);
  searchTimeout = window.setTimeout(() => {
    pagination.value.page = 1;
    loadLeads();
  }, 500);
}

function changePage(page: number) {
  if (page < 1 || page > pagination.value.pages) return;
  pagination.value.page = page;
  loadLeads();
}

function resetFilters() {
  searchQuery.value = '';
  statusFilter.value = '';
  assistantFilter.value = '';
  pagination.value.page = 1;
  loadLeads();
  loadStats();
}

async function updateLeadStatus(lead: Lead, event: Event) {
  const newStatus = (event.target as HTMLSelectElement).value as LeadStatus;
  
  try {
    const response = await leadsApi.updateLead(lead._id, { status: newStatus });
    if (response.success) {
      lead.status = newStatus;
      loadStats(); // Rafraîchir les stats
    } else {
      alert('Erreur: ' + (response.error || 'Erreur inconnue'));
      (event.target as HTMLSelectElement).value = lead.status; // Revenir à l'ancien statut
    }
  } catch (err: any) {
    alert('Erreur: ' + err.message);
    (event.target as HTMLSelectElement).value = lead.status;
  }
}

function viewLead(lead: Lead) {
  selectedLead.value = { ...lead };
}

function closeDetailModal() {
  selectedLead.value = null;
}

async function saveNotes() {
  if (!selectedLead.value) return;

  try {
    const response = await leadsApi.updateLead(selectedLead.value._id, {
      notes: selectedLead.value.notes
    });
    
    if (response.success) {
      // Mettre à jour le lead dans la liste
      const index = leads.value.findIndex(l => l._id === selectedLead.value!._id);
      if (index !== -1) {
        leads.value[index].notes = selectedLead.value.notes;
      }
      alert('Notes enregistrées');
    } else {
      alert('Erreur: ' + (response.error || 'Erreur inconnue'));
    }
  } catch (err: any) {
    alert('Erreur: ' + err.message);
  }
}

async function deleteLead(lead: Lead) {
  if (!confirm(`Supprimer le lead "${lead.name}" ?`)) return;

  try {
    const response = await leadsApi.deleteLead(lead._id);
    if (response.success) {
      loadLeads();
      loadStats();
    } else {
      alert('Erreur: ' + (response.error || 'Erreur inconnue'));
    }
  } catch (err: any) {
    alert('Erreur: ' + err.message);
  }
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n.charAt(0))
    .join('')
    .toUpperCase()
    .substring(0, 2);
}

function getStatusColorClass(status: string): string {
  const colors: Record<string, string> = {
    new: 'bg-blue-100 text-blue-800',
    contacted: 'bg-yellow-100 text-yellow-800',
    qualified: 'bg-purple-100 text-purple-800',
    converted: 'bg-green-100 text-green-800',
    lost: 'bg-red-100 text-red-800'
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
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
  loadLeads();
  loadStats();
});
</script>









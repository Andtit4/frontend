<template>
  <ModernLayout
    page-title="Gestion des Leads"
    page-subtitle="Suivez vos prospects et optimisez vos conversions"
  >
    <!-- Stats Cards -->
    <div v-if="stats" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 mb-8">
      <StatCard
        title="Total"
        :value="stats.total"
        :icon="TotalIcon"
        color="purple"
      />
      <StatCard
        title="Nouveaux"
        :value="stats.new"
        :icon="NewIcon"
        color="blue"
      />
      <StatCard
        title="Contactés"
        :value="stats.contacted"
        :icon="ContactedIcon"
        color="orange"
      />
      <StatCard
        title="Qualifiés"
        :value="stats.qualified"
        :icon="QualifiedIcon"
        color="indigo"
      />
      <StatCard
        title="Convertis"
        :value="stats.converted"
        :icon="ConvertedIcon"
        color="green"
      />
      <StatCard
        title="Taux"
        :value="`${stats.conversionRate}%`"
        :icon="RateIcon"
        color="pink"
      />
    </div>

    <!-- Filters -->
    <div class="bg-white rounded-2xl shadow-lg p-6 mb-8">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Rechercher un lead..."
          class="px-5 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition"
          @input="debouncedSearch"
        />
        <select
          v-model="statusFilter"
          class="px-5 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition"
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
          class="px-5 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition"
          @change="loadLeads"
        >
          <option value="">Tous les assistants</option>
          <option v-for="asst in assistants" :key="asst._id" :value="asst._id">
            {{ asst.name }}
          </option>
        </select>
        <button
          @click="resetFilters"
          class="bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold px-5 py-3 rounded-xl transition"
        >
          Réinitialiser
        </button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="flex justify-center items-center py-20">
      <div class="inline-block animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-[#9c1ffb]"></div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="bg-red-50 border-2 border-red-200 text-red-700 px-6 py-4 rounded-2xl">
      {{ error }}
    </div>

    <!-- Leads Table -->
    <div v-else-if="leads.length > 0" class="bg-white rounded-2xl shadow-lg overflow-hidden">
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Prospect</th>
              <th class="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Contact</th>
              <th class="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Intéressé par</th>
              <th class="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Assistant</th>
              <th class="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Statut</th>
              <th class="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Date</th>
              <th class="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="lead in leads" :key="lead._id" class="hover:bg-gray-50 transition">
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                  <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-[#9c1ffb] to-purple-600 text-white flex items-center justify-center font-bold text-sm shadow-md">
                    {{ getInitials(lead.name) }}
                  </div>
                  <div class="ml-3">
                    <div class="text-sm font-bold text-gray-900">{{ lead.name }}</div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4">
                <div class="text-sm">
                  <div v-if="lead.whatsapp" class="flex items-center gap-2 text-green-600 mb-1">
                    <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                    </svg>
                    <a :href="`https://wa.me/${lead.whatsapp}`" target="_blank" class="hover:underline font-medium">{{ lead.whatsapp }}</a>
                  </div>
                  <div v-if="lead.email" class="text-gray-600 text-xs">{{ lead.email }}</div>
                  <div v-if="lead.phone" class="text-gray-600 text-xs">{{ lead.phone }}</div>
                </div>
              </td>
              <td class="px-6 py-4">
                <div class="text-sm font-medium text-gray-900">{{ lead.interestedIn || 'Non spécifié' }}</div>
                <div v-if="lead.message" class="text-xs text-gray-500 truncate max-w-xs mt-1">{{ lead.message }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">{{ lead.assistant.name }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <select
                  :value="lead.status"
                  @change="updateLeadStatus(lead, $event)"
                  :class="getStatusColorClass(lead.status)"
                  class="px-3 py-1.5 text-xs font-bold rounded-xl border-0 focus:ring-2 focus:ring-[#9c1ffb] outline-none cursor-pointer"
                >
                  <option value="new">Nouveau</option>
                  <option value="contacted">Contacté</option>
                  <option value="qualified">Qualifié</option>
                  <option value="converted">Converti</option>
                  <option value="lost">Perdu</option>
                </select>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-medium">
                {{ formatDate(lead.createdAt) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-semibold space-x-3">
                <button
                  @click="viewLead(lead)"
                  class="text-[#9c1ffb] hover:text-purple-700 transition"
                >
                  Détails
                </button>
                <button
                  @click="deleteLead(lead)"
                  class="text-red-600 hover:text-red-700 transition"
                >
                  Supprimer
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div v-if="pagination.pages > 1" class="bg-gray-50 px-6 py-4 flex items-center justify-between border-t-2 border-gray-100">
        <div class="text-sm font-medium text-gray-700">
          Page {{ pagination.page }} sur {{ pagination.pages }} ({{ pagination.total }} lead(s))
        </div>
        <div class="flex gap-3">
          <button
            @click="changePage(pagination.page - 1)"
            :disabled="pagination.page === 1"
            :class="{ 'opacity-50 cursor-not-allowed': pagination.page === 1 }"
            class="px-5 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-sm font-semibold hover:bg-gray-50 hover:border-[#9c1ffb] transition"
          >
            Précédent
          </button>
          <button
            @click="changePage(pagination.page + 1)"
            :disabled="pagination.page === pagination.pages"
            :class="{ 'opacity-50 cursor-not-allowed': pagination.page === pagination.pages }"
            class="px-5 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-sm font-semibold hover:bg-gray-50 hover:border-[#9c1ffb] transition"
          >
            Suivant
          </button>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="text-center py-20">
      <div class="w-24 h-24 mx-auto bg-gradient-to-br from-[#9c1ffb]/10 to-purple-100 rounded-full flex items-center justify-center mb-6">
        <svg class="w-12 h-12 text-[#9c1ffb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
        </svg>
      </div>
      <p class="text-2xl font-bold text-gray-900 mb-3">Aucun lead</p>
      <p class="text-gray-500 mb-6">Les prospects intéressés par vos produits apparaîtront ici</p>
    </div>

    <!-- Detail Modal -->
    <div v-if="selectedLead" class="fixed inset-0 bg-black/50 backdrop-blur-sm overflow-y-auto h-full w-full flex items-center justify-center z-50 p-4" @click.self="closeDetailModal">
      <div class="bg-white rounded-2xl shadow-2xl p-8 max-w-2xl w-full mx-4 transform transition-all">
        <div class="flex justify-between items-start mb-8">
          <div>
            <h3 class="text-3xl font-bold text-gray-900">Détails du lead</h3>
            <p class="text-gray-500 mt-1">Informations complètes</p>
          </div>
          <button @click="closeDetailModal" class="w-10 h-10 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition">
            <svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>

        <div class="space-y-6">
          <div>
            <label class="block text-sm font-bold text-gray-700 mb-2">Nom</label>
            <p class="text-gray-900 bg-gray-50 px-4 py-3 rounded-xl">{{ selectedLead.name }}</p>
          </div>

          <div v-if="selectedLead.whatsapp || selectedLead.email || selectedLead.phone">
            <label class="block text-sm font-bold text-gray-700 mb-2">Contact</label>
            <div class="space-y-2 bg-gray-50 px-4 py-3 rounded-xl">
              <p v-if="selectedLead.whatsapp" class="text-gray-900 flex items-center gap-2">
                <span class="font-semibold">WhatsApp:</span>
                <a :href="`https://wa.me/${selectedLead.whatsapp}`" target="_blank" class="text-green-600 hover:underline">
                  {{ selectedLead.whatsapp }}
                </a>
              </p>
              <p v-if="selectedLead.email" class="text-gray-900">
                <span class="font-semibold">Email:</span> {{ selectedLead.email }}
              </p>
              <p v-if="selectedLead.phone" class="text-gray-900">
                <span class="font-semibold">Téléphone:</span> {{ selectedLead.phone }}
              </p>
            </div>
          </div>

          <div v-if="selectedLead.interestedIn">
            <label class="block text-sm font-bold text-gray-700 mb-2">Intéressé par</label>
            <p class="text-gray-900 bg-gray-50 px-4 py-3 rounded-xl">{{ selectedLead.interestedIn }}</p>
          </div>

          <div v-if="selectedLead.message">
            <label class="block text-sm font-bold text-gray-700 mb-2">Message</label>
            <p class="text-gray-900 bg-gray-50 px-4 py-3 rounded-xl">{{ selectedLead.message }}</p>
          </div>

          <div>
            <label class="block text-sm font-bold text-gray-700 mb-2">Statut</label>
            <span :class="getStatusColorClass(selectedLead.status)" class="inline-block px-4 py-2 rounded-xl text-sm font-bold">
              {{ getStatusLabel(selectedLead.status) }}
            </span>
          </div>

          <div>
            <label class="block text-sm font-bold text-gray-700 mb-2">Assistant</label>
            <p class="text-gray-900 bg-gray-50 px-4 py-3 rounded-xl">{{ selectedLead.assistant.name }}</p>
          </div>

          <div>
            <label class="block text-sm font-bold text-gray-700 mb-2">Date de création</label>
            <p class="text-gray-900 bg-gray-50 px-4 py-3 rounded-xl">{{ formatDate(selectedLead.createdAt) }}</p>
          </div>
        </div>

        <div class="mt-8 flex gap-3">
          <button
            @click="closeDetailModal"
            class="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 px-6 rounded-xl transition font-semibold"
          >
            Fermer
          </button>
          <button
            @click="deleteLead(selectedLead); closeDetailModal()"
            class="flex-1 bg-red-500 hover:bg-red-600 text-white py-3 px-6 rounded-xl transition font-semibold shadow-md shadow-red-500/30"
          >
            Supprimer
          </button>
        </div>
      </div>
    </div>
  </ModernLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, h } from 'vue';
import { leadsApi, assistantsApi } from '@/api';
import type { Lead } from '@/api';
import ModernLayout from '@/components/layout/ModernLayout.vue';
import StatCard from '@/components/common/StatCard.vue';

// State
const loading = ref(true);
const error = ref<string | null>(null);
const leads = ref<Lead[]>([]);
const selectedLead = ref<Lead | null>(null);
const assistants = ref<any[]>([]);

const stats = ref({
  total: 0,
  new: 0,
  contacted: 0,
  qualified: 0,
  converted: 0,
  conversionRate: 0
});

const searchQuery = ref('');
const statusFilter = ref('');
const assistantFilter = ref('');

const pagination = ref({
  page: 1,
  pages: 1,
  total: 0
});

// Icons
const TotalIcon = () => h('svg', { class: 'w-7 h-7', fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z' })
]);

const NewIcon = () => h('svg', { class: 'w-7 h-7', fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M12 4v16m8-8H4' })
]);

const ContactedIcon = () => h('svg', { class: 'w-7 h-7', fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z' })
]);

const QualifiedIcon = () => h('svg', { class: 'w-7 h-7', fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' })
]);

const ConvertedIcon = () => h('svg', { class: 'w-7 h-7', fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M5 13l4 4L19 7' })
]);

const RateIcon = () => h('svg', { class: 'w-7 h-7', fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6' })
]);

// Methods
async function loadLeads() {
  loading.value = true;
  error.value = null;

  try {
    const response = await leadsApi.getLeads({
      page: pagination.value.page,
      limit: 10,
      search: searchQuery.value,
      status: statusFilter.value,
      assistantId: assistantFilter.value
    });

    if (response.success && response.data) {
      leads.value = response.data.leads;
      pagination.value = response.data.pagination;
    }
  } catch (err: any) {
    error.value = err.message || 'Erreur lors du chargement des leads';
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
    console.error('Error loading stats:', err);
  }
}

async function loadAssistants() {
  try {
    const response = await assistantsApi.getAssistants();
    if (response.success && response.data) {
      assistants.value = response.data.assistants;
    }
  } catch (err) {
    console.error('Error loading assistants:', err);
  }
}

function getInitials(name: string): string {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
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

function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    new: 'Nouveau',
    contacted: 'Contacté',
    qualified: 'Qualifié',
    converted: 'Converti',
    lost: 'Perdu'
  };
  return labels[status] || status;
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

async function updateLeadStatus(lead: Lead, event: Event) {
  const newStatus = (event.target as HTMLSelectElement).value;
  try {
    const response = await leadsApi.updateLead(lead._id, { status: newStatus });
    if (response.success) {
      await loadLeads();
      await loadStats();
    }
  } catch (err) {
    console.error('Error updating lead status:', err);
  }
}

function viewLead(lead: Lead) {
  selectedLead.value = lead;
}

function closeDetailModal() {
  selectedLead.value = null;
}

async function deleteLead(lead: Lead) {
  if (confirm(`Êtes-vous sûr de vouloir supprimer le lead "${lead.name}" ?`)) {
    try {
      const response = await leadsApi.deleteLead(lead._id);
      if (response.success) {
        await loadLeads();
        await loadStats();
      }
    } catch (err) {
      console.error('Error deleting lead:', err);
    }
  }
}

function changePage(page: number) {
  pagination.value.page = page;
  loadLeads();
}

function resetFilters() {
  searchQuery.value = '';
  statusFilter.value = '';
  assistantFilter.value = '';
  pagination.value.page = 1;
  loadLeads();
}

let debounceTimeout: NodeJS.Timeout;
function debouncedSearch() {
  clearTimeout(debounceTimeout);
  debounceTimeout = setTimeout(() => {
    pagination.value.page = 1;
    loadLeads();
  }, 500);
}

// Lifecycle
onMounted(async () => {
  await Promise.all([
    loadLeads(),
    loadStats(),
    loadAssistants()
  ]);
});
</script>




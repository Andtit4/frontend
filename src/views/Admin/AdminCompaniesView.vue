<template>
  <ModernLayout
    page-title="Entreprises"
    :page-subtitle="`${pagination?.total || 0} entreprises enregistrées`"
    show-back-button
  >
    <div class="space-y-8">
      <!-- Loading State -->
      <div v-if="loading" class="text-center py-20">
        <div class="inline-block animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-[#9c1ffb]"></div>
        <p class="text-gray-600 mt-6 font-medium text-lg">Chargement des entreprises...</p>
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

      <!-- Companies Grid -->
      <div v-else class="space-y-6">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            v-for="company in companies"
            :key="company._id"
            class="group relative bg-gradient-to-br from-white to-gray-50 border-2 border-gray-100 rounded-2xl p-6 hover:shadow-xl hover:border-[#9c1ffb] transition-all duration-300"
          >
            <div class="flex items-start justify-between mb-4">
              <div class="flex-1">
                <h3 class="text-xl font-bold text-gray-900 mb-1">{{ company.name }}</h3>
                <p v-if="company.domain" class="text-sm text-gray-600">{{ company.domain }}</p>
              </div>
              <span
                v-if="company.subscription"
                :class="getPlanColorClass(company.subscription.plan)"
                class="px-3 py-1.5 text-xs font-bold rounded-xl shadow-sm"
              >
                {{ getPlanLabel(company.subscription.plan) }}
              </span>
            </div>

            <div class="space-y-3 mb-4">
              <div class="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <span class="text-sm font-medium text-gray-600">Utilisateurs</span>
                <span class="text-lg font-bold text-gray-900">{{ company.usersCount }}</span>
              </div>
              <div class="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <span class="text-sm font-medium text-gray-600">Assistants</span>
                <span class="text-lg font-bold text-gray-900">{{ company.assistantsCount }}</span>
              </div>
              <div class="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <span class="text-sm font-medium text-gray-600">Statut</span>
                <span
                  v-if="company.subscription"
                  :class="company.subscription.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
                  class="px-3 py-1 rounded-lg text-xs font-bold"
                >
                  {{ getStatusLabel(company.subscription.status) }}
                </span>
              </div>
            </div>

            <div class="text-xs text-gray-500 border-t border-gray-200 pt-4 font-medium">
              Créée le {{ formatDate(company.createdAt) }}
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <div v-if="pagination && pagination.pages > 1" class="flex justify-center gap-3">
          <button
            v-for="page in pagination.pages"
            :key="page"
            @click="changePage(page)"
            :class="page === pagination.page ? 'bg-gradient-to-r from-[#9c1ffb] to-purple-600 text-white shadow-2xl scale-110' : 'bg-white text-gray-700 hover:bg-gray-50'"
            class="px-6 py-3 rounded-xl border-2 font-bold transition-all duration-300 hover:scale-105"
          >
            {{ page }}
          </button>
        </div>
      </div>
    </div>
  </ModernLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { adminApi, type CompanyWithStats, type Pagination } from '@/api';
import ModernLayout from '@/components/layout/ModernLayout.vue';

// State
const loading = ref(true);
const error = ref<string | null>(null);
const companies = ref<CompanyWithStats[]>([]);
const pagination = ref<Pagination | null>(null);
const currentPage = ref(1);

// Methods
async function loadCompanies() {
  loading.value = true;
  error.value = null;

  try {
    const response = await adminApi.getCompanies({
      page: currentPage.value,
      limit: 12
    });

    if (response.success && response.data) {
      companies.value = response.data.companies;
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

function changePage(page: number) {
  currentPage.value = page;
  loadCompanies();
}

function getPlanLabel(plan: string): string {
  const labels: Record<string, string> = {
    free: 'Gratuit',
    basic: 'Basic',
    pro: 'Pro'
  };
  return labels[plan] || plan;
}

function getPlanColorClass(plan: string): string {
  const colors: Record<string, string> = {
    free: 'bg-gray-100 text-gray-800',
    basic: 'bg-blue-100 text-blue-800',
    pro: 'bg-purple-100 text-purple-800'
  };
  return colors[plan] || 'bg-gray-100 text-gray-800';
}

function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    active: 'Actif',
    inactive: 'Inactif',
    canceled: 'Annulé',
    past_due: 'En retard'
  };
  return labels[status] || status;
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

// Lifecycle
onMounted(() => {
  loadCompanies();
});
</script>













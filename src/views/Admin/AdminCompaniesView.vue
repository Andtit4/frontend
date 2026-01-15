<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-7xl mx-auto px-4">
      <!-- Header -->
      <div class="mb-8">
        <button
          @click="$router.push('/admin')"
          class="text-blue-600 hover:text-blue-700 flex items-center gap-2 mb-4"
        >
          ← Retour à l'administration
        </button>
        <h1 class="text-3xl font-bold text-gray-900">Entreprises</h1>
        <p class="text-gray-600 mt-2">{{ pagination?.total || 0 }} entreprises enregistrées</p>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="flex justify-center items-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        {{ error }}
      </div>

      <!-- Companies Grid -->
      <div v-else class="space-y-6">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            v-for="company in companies"
            :key="company._id"
            class="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition"
          >
            <div class="flex items-start justify-between mb-4">
              <div>
                <h3 class="text-lg font-semibold text-gray-900">{{ company.name }}</h3>
                <p v-if="company.domain" class="text-sm text-gray-600">{{ company.domain }}</p>
              </div>
              <span
                v-if="company.subscription"
                :class="getPlanColorClass(company.subscription.plan)"
                class="px-2 py-1 text-xs font-semibold rounded-full"
              >
                {{ getPlanLabel(company.subscription.plan) }}
              </span>
            </div>

            <div class="space-y-2 mb-4">
              <div class="flex items-center justify-between text-sm">
                <span class="text-gray-600">Utilisateurs</span>
                <span class="font-medium text-gray-900">{{ company.usersCount }}</span>
              </div>
              <div class="flex items-center justify-between text-sm">
                <span class="text-gray-600">Assistants</span>
                <span class="font-medium text-gray-900">{{ company.assistantsCount }}</span>
              </div>
              <div class="flex items-center justify-between text-sm">
                <span class="text-gray-600">Statut</span>
                <span
                  v-if="company.subscription"
                  :class="company.subscription.status === 'active' ? 'text-green-600' : 'text-red-600'"
                  class="font-medium"
                >
                  {{ getStatusLabel(company.subscription.status) }}
                </span>
              </div>
            </div>

            <div class="text-xs text-gray-500 border-t pt-3">
              Créée le {{ formatDate(company.createdAt) }}
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <div v-if="pagination" class="bg-white rounded-xl shadow-sm px-6 py-3 flex items-center justify-between">
          <div class="text-sm text-gray-700">
            Page {{ pagination.page }} sur {{ pagination.pages }}
          </div>
          <div class="flex gap-2">
            <button
              @click="changePage(pagination.page - 1)"
              :disabled="pagination.page <= 1"
              class="px-3 py-1 bg-white border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Précédent
            </button>
            <button
              @click="changePage(pagination.page + 1)"
              :disabled="pagination.page >= pagination.pages"
              class="px-3 py-1 bg-white border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Suivant
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { adminApi, type CompanyWithStats, type Pagination } from '@/api';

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













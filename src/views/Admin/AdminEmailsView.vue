<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-7xl mx-auto px-4">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-2">Historique des Emails</h1>
        <p class="text-gray-600">Journal de tous les emails envoyés par la plateforme</p>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div class="bg-white rounded-xl shadow-lg p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600 mb-1">Total envoyés</p>
              <p class="text-2xl font-bold text-green-600">{{ stats.sent }}</p>
            </div>
            <div class="bg-green-100 rounded-full p-3">
              <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-lg p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600 mb-1">Échoués</p>
              <p class="text-2xl font-bold text-red-600">{{ stats.failed }}</p>
            </div>
            <div class="bg-red-100 rounded-full p-3">
              <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-lg p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600 mb-1">En attente</p>
              <p class="text-2xl font-bold text-yellow-600">{{ stats.pending }}</p>
            </div>
            <div class="bg-yellow-100 rounded-full p-3">
              <svg class="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-lg p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600 mb-1">Taux de succès</p>
              <p class="text-2xl font-bold text-blue-600">{{ successRate }}%</p>
            </div>
            <div class="bg-blue-100 rounded-full p-3">
              <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <!-- Filters -->
      <div class="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">Rechercher</label>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Email, sujet..."
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              @input="debouncedSearch"
            />
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">Statut</label>
            <select
              v-model="statusFilter"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              @change="loadEmails"
            >
              <option value="">Tous</option>
              <option value="sent">Envoyés</option>
              <option value="failed">Échoués</option>
              <option value="pending">En attente</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">Template</label>
            <select
              v-model="templateFilter"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              @change="loadEmails"
            >
              <option value="">Tous</option>
              <option value="welcome">Bienvenue</option>
              <option value="account-deactivated">Compte désactivé</option>
              <option value="account-reactivated">Compte réactivé</option>
              <option value="subscription-changed">Changement d'abonnement</option>
              <option value="password-reset">Réinitialisation mot de passe</option>
            </select>
          </div>
          <div class="flex items-end">
            <button
              @click="resetFilters"
              class="w-full px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-lg transition"
            >
              Réinitialiser
            </button>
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
        <p class="text-gray-600 mt-4">Chargement des emails...</p>
      </div>

      <!-- Emails Table -->
      <div v-else-if="emails.length > 0" class="bg-white rounded-xl shadow-lg overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Destinataire</th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Sujet</th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Template</th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Statut</th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Date</th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="email in emails" :key="email._id" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm font-semibold text-gray-900">{{ email.to }}</div>
                  <div v-if="email.user" class="text-xs text-gray-500">
                    {{ email.user.firstName }} {{ email.user.lastName }}
                  </div>
                </td>
                <td class="px-6 py-4">
                  <div class="text-sm text-gray-900">{{ email.subject }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-purple-100 text-purple-800">
                    {{ formatTemplate(email.template) }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span
                    :class="{
                      'bg-green-100 text-green-800': email.status === 'sent',
                      'bg-red-100 text-red-800': email.status === 'failed',
                      'bg-yellow-100 text-yellow-800': email.status === 'pending'
                    }"
                    class="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full"
                  >
                    {{ formatStatus(email.status) }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  <div>{{ formatDate(email.createdAt) }}</div>
                  <div v-if="email.sentAt" class="text-xs text-green-600">
                    Envoyé: {{ formatDate(email.sentAt) }}
                  </div>
                  <div v-if="email.failedAt" class="text-xs text-red-600">
                    Échoué: {{ formatDate(email.failedAt) }}
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button
                    @click="viewDetails(email)"
                    class="text-blue-600 hover:text-blue-900 font-semibold"
                  >
                    Détails
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div v-if="totalPages > 1" class="bg-gray-50 px-6 py-4 flex items-center justify-between border-t border-gray-200">
          <div class="text-sm text-gray-700">
            Page {{ currentPage }} sur {{ totalPages }} ({{ totalEmails }} email(s) au total)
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
        <p class="text-gray-600 text-lg">Aucun email trouvé.</p>
      </div>

      <!-- Detail Modal -->
      <div v-if="selectedEmail" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50" @click.self="closeDetails">
        <div class="bg-white rounded-xl shadow-2xl p-8 max-w-2xl w-full mx-4">
          <div class="flex justify-between items-start mb-6">
            <h3 class="text-2xl font-bold text-gray-900">Détails de l'email</h3>
            <button @click="closeDetails" class="text-gray-400 hover:text-gray-600">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>

          <div class="space-y-4">
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Destinataire</label>
              <p class="text-gray-900">{{ selectedEmail.to }}</p>
            </div>

            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">De</label>
              <p class="text-gray-900">{{ selectedEmail.from }}</p>
            </div>

            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Sujet</label>
              <p class="text-gray-900">{{ selectedEmail.subject }}</p>
            </div>

            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Template</label>
              <p class="text-gray-900">{{ formatTemplate(selectedEmail.template) }}</p>
            </div>

            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Statut</label>
              <span
                :class="{
                  'bg-green-100 text-green-800': selectedEmail.status === 'sent',
                  'bg-red-100 text-red-800': selectedEmail.status === 'failed',
                  'bg-yellow-100 text-yellow-800': selectedEmail.status === 'pending'
                }"
                class="px-3 py-1 inline-flex text-sm font-semibold rounded-full"
              >
                {{ formatStatus(selectedEmail.status) }}
              </span>
            </div>

            <div v-if="selectedEmail.user" class="border-t pt-4">
              <label class="block text-sm font-semibold text-gray-700 mb-1">Utilisateur associé</label>
              <p class="text-gray-900">
                {{ selectedEmail.user.firstName }} {{ selectedEmail.user.lastName }}
                <span class="text-gray-500">({{ selectedEmail.user.email }})</span>
              </p>
            </div>

            <div v-if="selectedEmail.company" class="border-t pt-4">
              <label class="block text-sm font-semibold text-gray-700 mb-1">Entreprise</label>
              <p class="text-gray-900">{{ selectedEmail.company.name }}</p>
            </div>

            <div class="border-t pt-4">
              <label class="block text-sm font-semibold text-gray-700 mb-1">Dates</label>
              <div class="text-sm text-gray-600 space-y-1">
                <div>Créé: {{ formatDate(selectedEmail.createdAt) }}</div>
                <div v-if="selectedEmail.sentAt" class="text-green-600">
                  Envoyé: {{ formatDate(selectedEmail.sentAt) }}
                </div>
                <div v-if="selectedEmail.failedAt" class="text-red-600">
                  Échoué: {{ formatDate(selectedEmail.failedAt) }}
                </div>
              </div>
            </div>

            <div v-if="selectedEmail.error" class="border-t pt-4">
              <label class="block text-sm font-semibold text-red-700 mb-1">Erreur</label>
              <p class="text-red-600 text-sm bg-red-50 p-3 rounded-lg">{{ selectedEmail.error }}</p>
            </div>

            <div v-if="selectedEmail.metadata && Object.keys(selectedEmail.metadata).length > 0" class="border-t pt-4">
              <label class="block text-sm font-semibold text-gray-700 mb-1">Métadonnées</label>
              <pre class="text-xs text-gray-600 bg-gray-50 p-3 rounded-lg overflow-auto">{{ JSON.stringify(selectedEmail.metadata, null, 2) }}</pre>
            </div>
          </div>

          <div class="mt-6 flex justify-end">
            <button
              @click="closeDetails"
              class="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-lg transition"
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
import { ref, onMounted, computed } from 'vue';
import { adminApi } from '@/api';

interface EmailLog {
  _id: string;
  to: string;
  from: string;
  subject: string;
  template: string;
  status: 'pending' | 'sent' | 'failed';
  sentAt?: Date;
  failedAt?: Date;
  error?: string;
  user?: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  company?: {
    _id: string;
    name: string;
  };
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

// State
const loading = ref(true);
const error = ref<string | null>(null);
const emails = ref<EmailLog[]>([]);
const currentPage = ref(1);
const totalPages = ref(1);
const totalEmails = ref(0);
const searchQuery = ref('');
const statusFilter = ref('');
const templateFilter = ref('');
const selectedEmail = ref<EmailLog | null>(null);

const stats = ref({
  sent: 0,
  failed: 0,
  pending: 0,
  total: 0
});

let searchTimeout: number | null = null;

const successRate = computed(() => {
  const total = stats.value.sent + stats.value.failed;
  if (total === 0) return 0;
  return Math.round((stats.value.sent / total) * 100);
});

// Methods
async function loadEmails() {
  loading.value = true;
  error.value = null;

  try {
    const params: any = {
      page: currentPage.value,
      limit: 20,
    };

    if (searchQuery.value) params.search = searchQuery.value;
    if (statusFilter.value) params.status = statusFilter.value;
    if (templateFilter.value) params.template = templateFilter.value;

    const response = await adminApi.getEmailLogs(params);

    if (response.success && response.data) {
      emails.value = response.data.docs as EmailLog[];
      totalPages.value = response.data.totalPages;
      totalEmails.value = response.data.totalDocs;
      currentPage.value = response.data.page;

      // Calculate stats
      const allStatuses = await Promise.all([
        adminApi.getEmailLogs({ status: 'sent', limit: 1 }),
        adminApi.getEmailLogs({ status: 'failed', limit: 1 }),
        adminApi.getEmailLogs({ status: 'pending', limit: 1 }),
      ]);

      stats.value = {
        sent: allStatuses[0].data?.totalDocs || 0,
        failed: allStatuses[1].data?.totalDocs || 0,
        pending: allStatuses[2].data?.totalDocs || 0,
        total: totalEmails.value
      };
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
    loadEmails();
  }, 500);
}

async function changePage(page: number) {
  if (page < 1 || page > totalPages.value) return;
  currentPage.value = page;
  await loadEmails();
}

function resetFilters() {
  searchQuery.value = '';
  statusFilter.value = '';
  templateFilter.value = '';
  currentPage.value = 1;
  loadEmails();
}

function viewDetails(email: EmailLog) {
  selectedEmail.value = email;
}

function closeDetails() {
  selectedEmail.value = null;
}

function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

function formatStatus(status: string): string {
  const statusMap: Record<string, string> = {
    sent: 'Envoyé',
    failed: 'Échoué',
    pending: 'En attente'
  };
  return statusMap[status] || status;
}

function formatTemplate(template: string): string {
  const templateMap: Record<string, string> = {
    'welcome': 'Bienvenue',
    'account-deactivated': 'Compte désactivé',
    'account-reactivated': 'Compte réactivé',
    'subscription-changed': 'Changement d\'abonnement',
    'password-reset': 'Réinitialisation mot de passe'
  };
  return templateMap[template] || template;
}

// Lifecycle
onMounted(() => {
  loadEmails();
});
</script>













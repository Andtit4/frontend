<template>
  <ModernLayout
    page-title="Gestion des Commandes"
    page-subtitle="Liste et gestion de toutes les commandes"
    show-back-button
  >
    <div class="space-y-8">
      <!-- Filters -->
      <div class="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
        <div class="flex items-center gap-3 mb-6">
          <h3 class="text-xl font-bold text-gray-900">Filtres et recherche</h3>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-bold text-gray-900 mb-2">Rechercher</label>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Numéro, nom, email, téléphone..."
              class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white"
              @input="debouncedSearch"
            />
          </div>
          <div>
            <label class="block text-sm font-bold text-gray-900 mb-2">Statut</label>
            <select
              v-model="statusFilter"
              class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white"
              @change="loadOrders"
            >
              <option value="">Tous les statuts</option>
              <option value="pending">En attente</option>
              <option value="confirmed">Confirmée</option>
              <option value="preparing">En préparation</option>
              <option value="ready">Prête</option>
              <option value="delivering">En livraison</option>
              <option value="delivered">Livrée</option>
              <option value="cancelled">Annulée</option>
            </select>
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
        <p class="text-gray-600 mt-6 font-medium text-lg">Chargement des commandes...</p>
      </div>

      <!-- Orders Table -->
      <div v-else-if="orders && orders.length > 0" class="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gradient-to-r from-gray-50 to-gray-100">
              <tr>
                <th class="px-6 py-4 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">N° Commande</th>
                <th class="px-6 py-4 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">Client</th>
                <th class="px-6 py-4 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">Entreprise</th>
                <th class="px-6 py-4 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">Assistant</th>
                <th class="px-6 py-4 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">Montant</th>
                <th class="px-6 py-4 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">Statut</th>
                <th class="px-6 py-4 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">Date</th>
                <th class="px-6 py-4 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="order in orders" :key="order._id" class="hover:bg-gray-50 transition-colors">
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-base font-bold text-gray-900">{{ order.orderNumber }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm font-medium text-gray-900">{{ getCustomerName(order) }}</div>
                  <div class="text-xs text-gray-500">{{ order.customer?.email || 'N/A' }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm font-medium text-gray-900">{{ order.assistant?.company?.name || 'N/A' }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm font-medium text-gray-900">{{ order.assistant?.name || 'N/A' }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-base font-bold text-gray-900">{{ formatPrice(order.total) }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span
                    :class="getStatusClass(order.status)"
                    class="px-3 py-1.5 inline-flex text-xs font-bold rounded-xl"
                  >
                    {{ getStatusLabel(order.status) }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-medium">
                  {{ formatDate(order.createdAt) }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="flex items-center gap-2">
                    <button
                      @click="viewDetails(order)"
                      class="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-lg transition text-xs"
                    >
                      Voir
                    </button>
                    <button
                      @click="changeStatus(order)"
                      class="px-3 py-1.5 bg-green-50 hover:bg-green-100 text-green-700 font-bold rounded-lg transition text-xs"
                    >
                      Statut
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
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
          </svg>
        </div>
        <h3 class="text-3xl font-bold text-gray-900 mb-4">Aucune commande trouvée</h3>
        <p class="text-gray-600 text-lg">Aucune commande ne correspond à vos critères de recherche</p>
      </div>

      <!-- Modal Change Status -->
      <div
        v-if="showStatusModal"
        class="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        @click.self="closeStatusModal"
      >
        <div class="bg-white rounded-2xl max-w-md w-full shadow-2xl border-2 border-gray-100">
          <div class="p-8">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-2xl font-bold text-gray-900">Changer le statut</h2>
              <button
                @click="closeStatusModal"
                class="w-10 h-10 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-900 transition flex items-center justify-center"
              >
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            </div>

            <div v-if="selectedOrder" class="space-y-4">
              <div class="p-4 bg-gray-50 rounded-xl">
                <p class="text-sm font-medium text-gray-600 mb-1">Commande</p>
                <p class="text-lg font-bold text-gray-900">{{ selectedOrder.orderNumber }}</p>
              </div>

              <div class="p-4 bg-gray-50 rounded-xl">
                <p class="text-sm font-medium text-gray-600 mb-2">Statut actuel</p>
                <span
                  :class="getStatusClass(selectedOrder.status)"
                  class="px-3 py-1.5 inline-flex text-xs font-bold rounded-xl"
                >
                  {{ getStatusLabel(selectedOrder.status) }}
                </span>
              </div>

              <div>
                <label class="block text-sm font-bold text-gray-900 mb-3">Nouveau statut</label>
                <select
                  v-model="newStatus"
                  class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-white font-semibold"
                >
                  <option value="pending">En attente</option>
                  <option value="confirmed">Confirmée</option>
                  <option value="preparing">En préparation</option>
                  <option value="ready">Prête</option>
                  <option value="delivering">En livraison</option>
                  <option value="delivered">Livrée</option>
                  <option value="cancelled">Annulée</option>
                </select>
              </div>

              <div class="flex gap-3 pt-4">
                <button
                  @click="confirmStatusChange"
                  :disabled="!newStatus || newStatus === selectedOrder.status || updatingStatus"
                  class="flex-1 px-6 py-4 bg-gradient-to-r from-[#9c1ffb] to-purple-600 hover:from-[#8a1ae0] hover:to-purple-700 text-white rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed font-bold shadow-lg shadow-purple-500/30"
                >
                  {{ updatingStatus ? 'Mise à jour...' : 'Confirmer' }}
                </button>
                <button
                  @click="closeStatusModal"
                  class="px-6 py-4 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition font-bold"
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </ModernLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { adminApi } from '@/api';
import { useRouter } from 'vue-router';
import ModernLayout from '@/components/layout/ModernLayout.vue';

const router = useRouter();

// State
const loading = ref(true);
const error = ref<string | null>(null);
const orders = ref<any[]>([]);
const currentPage = ref(1);
const totalPages = ref(1);
const totalOrders = ref(0);
const searchQuery = ref('');
const statusFilter = ref('');
const showStatusModal = ref(false);
const selectedOrder = ref<any>(null);
const newStatus = ref('');
const updatingStatus = ref(false);

let searchTimeout: number | null = null;

// Methods
async function loadOrders() {
  loading.value = true;
  error.value = null;

  try {
    const params: any = {
      page: currentPage.value,
      limit: 20,
    };

    if (searchQuery.value) params.search = searchQuery.value;
    if (statusFilter.value) params.status = statusFilter.value;

    const response = await adminApi.getAllOrders(params);

    if (response.success && response.data) {
      orders.value = response.data.orders || [];
      totalPages.value = response.data.pagination?.pages || 1;
      totalOrders.value = response.data.pagination?.total || 0;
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
    loadOrders();
  }, 500);
}

async function changePage(page: number) {
  if (page < 1 || page > totalPages.value) return;
  currentPage.value = page;
  await loadOrders();
}

function viewDetails(order: any) {
  router.push(`/admin/orders/${order._id}`);
}

function changeStatus(order: any) {
  selectedOrder.value = order;
  newStatus.value = order.status;
  showStatusModal.value = true;
}

function closeStatusModal() {
  showStatusModal.value = false;
  selectedOrder.value = null;
  newStatus.value = '';
}

async function confirmStatusChange() {
  if (!selectedOrder.value || !newStatus.value || newStatus.value === selectedOrder.value.status) return;

  updatingStatus.value = true;

  try {
    const response = await adminApi.updateOrderStatus(selectedOrder.value._id, newStatus.value);
    if (response.success) {
      closeStatusModal();
      await loadOrders();
    } else {
      alert('Erreur: ' + (response.error || 'Erreur inconnue'));
    }
  } catch (err: any) {
    alert('Erreur: ' + err.message);
  } finally {
    updatingStatus.value = false;
  }
}

function getCustomerName(order: any): string {
  if (order.customer) {
    return `${order.customer.firstName || ''} ${order.customer.lastName || ''}`.trim() || 'N/A';
  }
  return 'N/A';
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

function formatPrice(amount: number): string {
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount) + ' F CFA';
}

function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    pending: 'En attente',
    confirmed: 'Confirmée',
    preparing: 'En préparation',
    ready: 'Prête',
    delivering: 'En livraison',
    delivered: 'Livrée',
    cancelled: 'Annulée'
  };
  return labels[status] || status;
}

function getStatusClass(status: string): string {
  const classes: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-blue-100 text-blue-800',
    preparing: 'bg-indigo-100 text-indigo-800',
    ready: 'bg-purple-100 text-purple-800',
    delivering: 'bg-orange-100 text-orange-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800'
  };
  return classes[status] || 'bg-gray-100 text-gray-800';
}

onMounted(() => {
  loadOrders();
});
</script>


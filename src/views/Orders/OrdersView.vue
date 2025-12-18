<template>
  <div class="min-h-screen bg-gray-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Header -->
      <div class="mb-8">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-3xl font-bold text-gray-900">Mes Commandes</h1>
            <p class="text-gray-600 mt-1">Gérez toutes les commandes de vos clients</p>
          </div>
          <button
            @click="$router.push('/dashboard')"
            class="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg transition"
          >
            ← Retour
          </button>
        </div>
      </div>

      <!-- Stats Cards -->
      <div v-if="stats" class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div class="bg-white rounded-lg shadow-sm p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-600 text-sm">Total Commandes</p>
              <p class="text-2xl font-bold text-gray-900 mt-1">{{ stats.totalOrders }}</p>
            </div>
            <div class="bg-blue-100 rounded-full p-3">
              <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow-sm p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-600 text-sm">En Cours</p>
              <p class="text-2xl font-bold text-orange-600 mt-1">
                {{ stats.pendingOrders + stats.confirmedOrders + stats.preparingOrders + stats.deliveringOrders }}
              </p>
            </div>
            <div class="bg-orange-100 rounded-full p-3">
              <svg class="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow-sm p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-600 text-sm">Livrées</p>
              <p class="text-2xl font-bold text-green-600 mt-1">{{ stats.deliveredOrders }}</p>
            </div>
            <div class="bg-green-100 rounded-full p-3">
              <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow-sm p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-600 text-sm">Revenu Total</p>
              <p class="text-2xl font-bold text-blue-600 mt-1">{{ stats.totalRevenue.toFixed(2) }} €</p>
            </div>
            <div class="bg-blue-100 rounded-full p-3">
              <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <!-- Filters -->
      <div class="bg-white rounded-lg shadow-sm p-6 mb-6">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Statut</label>
            <select
              v-model="filters.status"
              @change="loadOrders"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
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

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Type de livraison</label>
            <select
              v-model="filters.deliveryType"
              @change="loadOrders"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Tous les types</option>
              <option value="delivery">Livraison</option>
              <option value="pickup">Retrait sur place</option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Assistant</label>
            <select
              v-model="selectedAssistantId"
              @change="loadOrders"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option v-for="assistant in assistants" :key="assistant._id" :value="assistant._id">
                {{ assistant.name }}
              </option>
            </select>
          </div>
        </div>
      </div>

      <!-- Orders List -->
      <div v-if="loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p class="text-gray-600 mt-4">Chargement des commandes...</p>
      </div>

      <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <p class="text-red-600">{{ error }}</p>
        <button @click="loadOrders" class="mt-4 text-blue-600 hover:text-blue-700">Réessayer</button>
      </div>

      <div v-else-if="orders.length === 0" class="bg-white rounded-lg shadow-sm p-12 text-center">
        <svg class="mx-auto h-16 w-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
        </svg>
        <h3 class="mt-4 text-lg font-medium text-gray-900">Aucune commande</h3>
        <p class="mt-2 text-gray-600">Vous n'avez pas encore reçu de commandes</p>
      </div>

      <div v-else class="space-y-4">
        <div
          v-for="order in orders"
          :key="order._id"
          class="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition"
        >
          <div class="flex items-start justify-between">
            <div class="flex-1">
              <!-- Order Header -->
              <div class="flex items-center gap-4 mb-4">
                <span class="font-mono text-sm font-bold text-gray-900">
                  #{{ order._id.slice(-8).toUpperCase() }}
                </span>
                <span
                  :class="getStatusColor(order.status)"
                  class="px-3 py-1 rounded-full text-xs font-medium"
                >
                  {{ getStatusLabel(order.status) }}
                </span>
                <span class="text-sm text-gray-600">
                  {{ new Date(order.createdAt).toLocaleString('fr-FR') }}
                </span>
              </div>

              <!-- Customer Info -->
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <p class="text-sm font-medium text-gray-700">Client</p>
                  <p class="text-gray-900">{{ order.customer.firstName }} {{ order.customer.lastName }}</p>
                  <p class="text-sm text-gray-600">{{ order.customer.phone }}</p>
                </div>

                <div>
                  <p class="text-sm font-medium text-gray-700">Livraison</p>
                  <p class="text-gray-900">
                    {{ order.deliveryType === 'delivery' ? 'Livraison' : 'Retrait sur place' }}
                  </p>
                  <p v-if="order.deliveryAddress" class="text-sm text-gray-600">
                    {{ order.deliveryAddress.street }}, {{ order.deliveryAddress.city }}
                  </p>
                </div>
              </div>

              <!-- Products -->
              <div class="border-t border-gray-200 pt-4">
                <p class="text-sm font-medium text-gray-700 mb-2">Produits</p>
                <div class="space-y-2">
                  <div
                    v-for="(product, idx) in order.products"
                    :key="idx"
                    class="flex items-center justify-between text-sm"
                  >
                    <span class="text-gray-900">
                      {{ product.quantity }}x {{ product.name }}
                    </span>
                    <span class="font-medium text-gray-700">
                      {{ (product.price * product.quantity).toFixed(2) }} {{ product.currency }}
                    </span>
                  </div>
                </div>
                <div class="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
                  <span class="font-bold text-gray-900">Total</span>
                  <span class="font-bold text-lg text-blue-600">
                    {{ order.total.toFixed(2) }} {{ order.currency }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Actions -->
            <div class="ml-6 flex flex-col gap-2">
              <button
                @click="viewOrder(order)"
                class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition"
              >
                Détails
              </button>

              <!-- Lien Livreur (si livraison) -->
              <button
                v-if="order.deliveryType === 'delivery' && order.trackingToken"
                @click="copyDeliveryLink(order.trackingToken)"
                class="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm transition flex items-center justify-center gap-2"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
                </svg>
                Lien Livreur
              </button>
              
              <button
                v-if="order.status === 'pending'"
                @click="updateStatus(order._id, 'confirmed')"
                class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm transition"
              >
                Confirmer
              </button>
              
              <button
                v-if="order.status === 'confirmed'"
                @click="updateStatus(order._id, 'preparing')"
                class="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-sm transition"
              >
                En préparation
              </button>
              
              <button
                v-if="order.status === 'preparing' && order.deliveryType === 'pickup'"
                @click="updateStatus(order._id, 'ready')"
                class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition"
              >
                Prête
              </button>
              
              <button
                v-if="order.status === 'preparing' && order.deliveryType === 'delivery'"
                @click="startDelivery(order)"
                class="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg text-sm transition"
              >
                Livrer
              </button>
              
              <button
                v-if="['ready', 'delivering'].includes(order.status)"
                @click="updateStatus(order._id, 'delivered')"
                class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm transition"
              >
                Terminée
              </button>
              
              <button
                v-if="!['delivered', 'cancelled'].includes(order.status)"
                @click="updateStatus(order._id, 'cancelled')"
                class="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm transition"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div v-if="pagination && pagination.pages > 1" class="mt-8 flex items-center justify-center gap-2">
        <button
          v-for="page in pagination.pages"
          :key="page"
          @click="changePage(page)"
          :class="page === pagination.page ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'"
          class="px-4 py-2 rounded-lg font-medium transition"
        >
          {{ page }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ordersApi, type Order, type OrderStatus as OrderStatusType, type OrderStats } from '@/api/orders.api';
import { assistantsApi } from '@/api';

const router = useRouter();

const orders = ref<Order[]>([]);
const stats = ref<OrderStats | null>(null);
const assistants = ref<any[]>([]);
const selectedAssistantId = ref<string>('');
const loading = ref(false);
const error = ref<string | null>(null);

const filters = ref({
  status: '',
  deliveryType: ''
});

const pagination = ref({
  page: 1,
  limit: 20,
  total: 0,
  pages: 1
});

async function loadAssistants() {
  try {
    const response = await assistantsApi.getAll();
    if (response.success && response.data) {
      assistants.value = response.data.assistants;
      if (assistants.value.length > 0) {
        selectedAssistantId.value = assistants.value[0]._id;
        await loadOrders();
        await loadStats();
      }
    }
  } catch (err: any) {
    console.error('Erreur chargement assistants:', err);
    error.value = 'Impossible de charger les assistants';
  }
}

async function loadOrders() {
  if (!selectedAssistantId.value) return;
  
  loading.value = true;
  error.value = null;

  try {
    const response = await ordersApi.getOrders(selectedAssistantId.value, {
      status: filters.value.status as OrderStatusType | undefined,
      deliveryType: filters.value.deliveryType as any,
      page: pagination.value.page,
      limit: pagination.value.limit
    });

    if (response.success && response.data) {
      orders.value = response.data.orders;
      pagination.value = response.data.pagination;
    }
  } catch (err: any) {
    error.value = err.message || 'Erreur lors du chargement des commandes';
  } finally {
    loading.value = false;
  }
}

async function loadStats() {
  if (!selectedAssistantId.value) return;

  try {
    const response = await ordersApi.getOrderStats(selectedAssistantId.value);
    if (response.success && response.data) {
      stats.value = response.data;
    }
  } catch (err) {
    console.error('Erreur chargement stats:', err);
  }
}

async function updateStatus(orderId: string, status: OrderStatusType) {
  try {
    const response = await ordersApi.updateOrderStatus(orderId, status);
    if (response.success) {
      await loadOrders();
      await loadStats();
    }
  } catch (err: any) {
    alert('Erreur: ' + err.message);
  }
}

function viewOrder(order: Order) {
  router.push(`/orders/${order._id}`);
}

function startDelivery(order: Order) {
  router.push(`/orders/${order._id}/delivery`);
}

function changePage(page: number) {
  pagination.value.page = page;
  loadOrders();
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

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-blue-100 text-blue-800',
    preparing: 'bg-orange-100 text-orange-800',
    ready: 'bg-cyan-100 text-cyan-800',
    delivering: 'bg-purple-100 text-purple-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800'
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
}

async function copyDeliveryLink(trackingToken: string) {
  const deliveryUrl = `${window.location.origin}/delivery/${trackingToken}`;
  
  try {
    await navigator.clipboard.writeText(deliveryUrl);
    alert(`Lien livreur copié !\n\n${deliveryUrl}\n\nTransmettez ce lien à votre livreur.`);
  } catch (err) {
    // Fallback si clipboard API non disponible
    prompt('Lien livreur (Ctrl+C pour copier):', deliveryUrl);
  }
}

onMounted(() => {
  loadAssistants();
});
</script>


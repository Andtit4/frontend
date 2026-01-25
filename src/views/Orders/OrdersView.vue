<template>
  <ModernLayout
    page-title="Mes Commandes"
    page-subtitle="Gérez toutes les commandes de vos clients"
  >
    <!-- Stats Cards -->
    <div v-if="stats" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <StatCard
        title="Total Commandes"
        :value="stats.totalOrders"
        :icon="TotalIcon"
        color="purple"
      />
      <StatCard
        title="En Cours"
        :value="stats.pendingOrders + stats.confirmedOrders + stats.preparingOrders + stats.deliveringOrders"
        :icon="PendingIcon"
        color="orange"
      />
      <StatCard
        title="Livrées"
        :value="stats.deliveredOrders"
        :icon="DeliveredIcon"
        color="green"
      />
      <StatCard
        title="Revenu Total"
        :value="`${stats.totalRevenue.toFixed(0)} FCFA`"
        :icon="RevenueIcon"
        color="blue"
      />
    </div>

    <!-- Filters -->
    <div class="bg-white rounded-2xl shadow-lg p-6 mb-8">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label class="block text-sm font-bold text-gray-700 mb-2">Statut</label>
          <select
            v-model="filters.status"
            @change="loadOrders"
            class="w-full px-5 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition"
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
          <label class="block text-sm font-bold text-gray-700 mb-2">Type de livraison</label>
          <select
            v-model="filters.deliveryType"
            @change="loadOrders"
            class="w-full px-5 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition"
          >
            <option value="">Tous les types</option>
            <option value="delivery">Livraison</option>
            <option value="pickup">Retrait sur place</option>
          </select>
        </div>

        <div>
          <label class="block text-sm font-bold text-gray-700 mb-2">Assistant</label>
          <select
            v-model="selectedAssistantId"
            @change="loadOrders"
            class="w-full px-5 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition"
          >
            <option v-for="assistant in assistants" :key="assistant._id" :value="assistant._id">
              {{ assistant.name }}
            </option>
          </select>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="flex justify-center items-center py-20">
      <div class="inline-block animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-[#9c1ffb]"></div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="bg-red-50 border-2 border-red-200 rounded-2xl p-8 text-center">
      <p class="text-red-700 font-medium mb-4">{{ error }}</p>
      <button @click="loadOrders" class="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl transition font-semibold">
        Réessayer
      </button>
    </div>

    <!-- Empty State -->
    <div v-else-if="orders.length === 0" class="text-center py-20">
      <div class="w-24 h-24 mx-auto bg-gradient-to-br from-[#9c1ffb]/10 to-purple-100 rounded-full flex items-center justify-center mb-6">
        <svg class="w-12 h-12 text-[#9c1ffb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
        </svg>
      </div>
      <p class="text-2xl font-bold text-gray-900 mb-3">Aucune commande</p>
      <p class="text-gray-500">Vous n'avez pas encore reçu de commandes</p>
    </div>

    <!-- Orders List -->
    <div v-else class="space-y-6">
      <div
        v-for="order in orders"
        :key="order._id"
        class="group bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-[#9c1ffb]/20"
      >
        <div class="flex items-start justify-between mb-6">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-[#9c1ffb] to-purple-600 flex items-center justify-center text-white font-bold shadow-md">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
              </svg>
            </div>
            <div>
              <span class="font-mono text-lg font-bold text-gray-900">
                #{{ order._id.slice(-8).toUpperCase() }}
              </span>
              <p class="text-sm text-gray-500 mt-1">
                {{ new Date(order.createdAt).toLocaleString('fr-FR') }}
              </p>
            </div>
          </div>
          
          <span
            :class="getStatusColor(order.status)"
            class="px-4 py-2 rounded-xl text-sm font-bold shadow-sm"
          >
            {{ getStatusLabel(order.status) }}
          </span>
        </div>

        <!-- Customer & Delivery Info -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div class="bg-gray-50 rounded-xl p-5">
            <div class="flex items-center gap-2 mb-3">
              <svg class="w-5 h-5 text-[#9c1ffb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
              </svg>
              <p class="text-sm font-bold text-gray-700">Client</p>
            </div>
            <p class="text-gray-900 font-semibold">{{ order.customer.firstName }} {{ order.customer.lastName }}</p>
            <p class="text-sm text-gray-600 mt-1">{{ order.customer.phone }}</p>
            <p v-if="order.customer.email" class="text-sm text-gray-600">{{ order.customer.email }}</p>
          </div>

          <div class="bg-gray-50 rounded-xl p-5">
            <div class="flex items-center gap-2 mb-3">
              <svg class="w-5 h-5 text-[#9c1ffb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
              </svg>
              <p class="text-sm font-bold text-gray-700">Livraison</p>
            </div>
            <p class="text-gray-900 font-semibold">
              {{ order.deliveryType === 'delivery' ? 'Livraison' : 'Retrait sur place' }}
            </p>
            <p v-if="order.deliveryAddress" class="text-sm text-gray-600 mt-1">
              {{ order.deliveryAddress.street }}
            </p>
            <p v-if="order.deliveryAddress" class="text-sm text-gray-600">
              {{ order.deliveryAddress.city }}, {{ order.deliveryAddress.postalCode }}
            </p>
          </div>
        </div>

        <!-- Products -->
        <div class="border-t-2 border-gray-100 pt-6 mb-6">
          <div class="flex items-center gap-2 mb-4">
            <svg class="w-5 h-5 text-[#9c1ffb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
            </svg>
            <p class="text-sm font-bold text-gray-700">Produits</p>
          </div>
          <div class="space-y-3">
            <div
              v-for="(product, idx) in order.products"
              :key="idx"
              class="flex items-center justify-between bg-gray-50 p-4 rounded-xl"
            >
              <div class="flex items-center gap-4">
                <span class="w-10 h-10 rounded-lg bg-[#9c1ffb]/10 text-[#9c1ffb] flex items-center justify-center font-bold">
                  {{ product.quantity }}
                </span>
                <div>
                  <p class="font-semibold text-gray-900">{{ product.name }}</p>
                  <p class="text-sm text-gray-500">{{ product.price.toFixed(0) }} FCFA × {{ product.quantity }}</p>
                </div>
              </div>
              <p class="font-bold text-gray-900">{{ (product.price * product.quantity).toFixed(0) }} FCFA</p>
            </div>
          </div>
        </div>

        <!-- Total -->
        <div class="flex items-center justify-between bg-gradient-to-r from-[#9c1ffb]/10 to-purple-100 p-5 rounded-xl">
          <p class="text-lg font-bold text-gray-900">Total</p>
          <p class="text-2xl font-extrabold text-[#9c1ffb]">{{ order.total.toFixed(0) }} FCFA</p>
        </div>

        <!-- Delivery Person Info / Link -->
        <div v-if="order.deliveryType === 'delivery' && order.deliveryPerson?.token" class="mt-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-5">
          <div class="flex items-center gap-2 mb-3">
            <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
            </svg>
            <p class="text-sm font-bold text-blue-800">Lien pour le livreur</p>
          </div>
          
          <!-- Show delivery person info if assigned -->
          <div v-if="order.deliveryPerson.name" class="mb-3">
            <p class="text-blue-900 font-semibold">{{ order.deliveryPerson.name }}</p>
            <p class="text-sm text-blue-700">{{ order.deliveryPerson.phone }}</p>
          </div>
          
          <p v-else class="text-sm text-blue-700 mb-3">Partagez ce lien avec votre livreur pour qu'il puisse suivre la commande</p>
          
          <!-- Delivery Link -->
          <div class="flex gap-2">
            <input
              :value="`${frontendUrl}/delivery/${order.deliveryPerson.token}`"
              readonly
              class="flex-1 px-3 py-2 bg-white border-2 border-blue-300 rounded-lg text-sm text-gray-700 font-mono"
            />
            <button
              @click="copyDeliveryLink(order.deliveryPerson.token)"
              class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition"
              title="Copier le lien"
            >
              📋 Copier
            </button>
          </div>
        </div>

        <!-- Actions -->
        <div class="mt-6 flex gap-3">
          <button
            v-if="order.status !== 'delivered' && order.status !== 'cancelled'"
            @click="updateOrderStatus(order)"
            class="flex-1 bg-[#9c1ffb] hover:bg-purple-700 text-white py-3 px-6 rounded-xl transition font-semibold shadow-md shadow-purple-500/30"
          >
            Mettre à jour le statut
          </button>
          <button
            v-if="order.deliveryType === 'delivery' && !order.deliveryPerson?.name"
            @click="assignDeliveryPerson(order)"
            class="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 px-6 rounded-xl transition font-semibold"
          >
            👤 Ajouter infos livreur
          </button>
          <button
            @click="viewOrderDetails(order)"
            class="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 px-6 rounded-xl transition font-semibold"
          >
            Voir détails
          </button>
        </div>
      </div>
    </div>

    <!-- Modal - Assign Delivery Person -->
    <div
      v-if="showDeliveryModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      @click.self="showDeliveryModal = false"
    >
      <div class="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl">
        <h3 class="text-2xl font-bold text-gray-900 mb-6">Informations du livreur</h3>
        
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-bold text-gray-700 mb-2">Nom du livreur</label>
            <input
              v-model="deliveryForm.name"
              type="text"
              placeholder="Ex: Jean Dupont"
              class="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition"
            />
          </div>

          <div>
            <label class="block text-sm font-bold text-gray-700 mb-2">Téléphone</label>
            <input
              v-model="deliveryForm.phone"
              type="tel"
              placeholder="Ex: +33 6 12 34 56 78"
              class="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition"
            />
          </div>
        </div>

        <div class="mt-6 flex gap-3">
          <button
            @click="showDeliveryModal = false"
            class="flex-1 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition font-semibold"
          >
            Annuler
          </button>
          <button
            @click="submitDeliveryPerson"
            :disabled="!deliveryForm.name || !deliveryForm.phone"
            class="flex-1 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Enregistrer
          </button>
        </div>
      </div>
    </div>
  </ModernLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, h } from 'vue';
import { ordersApi, assistantsApi } from '@/api';
import type { Order } from '@/api';
import ModernLayout from '@/components/layout/ModernLayout.vue';
import StatCard from '@/components/common/StatCard.vue';

// State
const loading = ref(true);
const error = ref<string | null>(null);
const orders = ref<Order[]>([]);
const assistants = ref<any[]>([]);
const selectedAssistantId = ref('');
const frontendUrl = ref(import.meta.env.VITE_FRONTEND_URL || 'http://localhost:5173');

const stats = ref({
  totalOrders: 0,
  pendingOrders: 0,
  confirmedOrders: 0,
  preparingOrders: 0,
  deliveringOrders: 0,
  deliveredOrders: 0,
  cancelledOrders: 0,
  totalRevenue: 0
});

const filters = ref({
  status: '',
  deliveryType: ''
});

// Delivery Person Modal
const showDeliveryModal = ref(false);
const selectedOrder = ref<Order | null>(null);
const deliveryForm = ref({
  name: '',
  phone: ''
});

// Icons
const TotalIcon = () => h('svg', { class: 'w-7 h-7', fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z' })
]);

const PendingIcon = () => h('svg', { class: 'w-7 h-7', fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' })
]);

const DeliveredIcon = () => h('svg', { class: 'w-7 h-7', fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' })
]);

const RevenueIcon = () => h('svg', { class: 'w-7 h-7', fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' })
]);

// Methods
async function loadOrders() {
  if (!selectedAssistantId.value) {
    orders.value = [];
    return;
  }

  loading.value = true;
  error.value = null;

  try {
    const response = await ordersApi.getOrders(
      selectedAssistantId.value,
      {
        status: filters.value.status as any,
        deliveryType: filters.value.deliveryType as any
      }
    );

    if (response.success && response.data) {
      orders.value = response.data.orders;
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
      stats.value = response.data as any;
    }
  } catch (err) {
    console.error('Error loading stats:', err);
  }
}

async function loadAssistants() {
  try {
    const response = await assistantsApi.getAll();
    if (response.success && response.data) {
      assistants.value = response.data.assistants;
      if (assistants.value.length > 0) {
        selectedAssistantId.value = assistants.value[0]._id;
      }
    }
  } catch (err) {
    console.error('Error loading assistants:', err);
  }
}

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-blue-100 text-blue-800',
    preparing: 'bg-purple-100 text-purple-800',
    ready: 'bg-indigo-100 text-indigo-800',
    delivering: 'bg-orange-100 text-orange-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800'
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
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

async function updateOrderStatus(order: Order) {
  const statusOrder = ['pending', 'confirmed', 'preparing', 'ready', 'delivering', 'delivered'];
  const currentIndex = statusOrder.indexOf(order.status);
  
  if (currentIndex < statusOrder.length - 1) {
    const nextStatus = statusOrder[currentIndex + 1];
    
    try {
      const response = await ordersApi.updateOrderStatus(order._id, nextStatus as any);
      if (response.success) {
        await loadOrders();
        await loadStats();
      }
    } catch (err) {
      console.error('Error updating order status:', err);
    }
  }
}

function viewOrderDetails(order: Order) {
  // Navigation vers détails de la commande (à implémenter)
  console.log('View order:', order);
}

function assignDeliveryPerson(order: Order) {
  selectedOrder.value = order;
  deliveryForm.value = {
    name: '',
    phone: ''
  };
  showDeliveryModal.value = true;
}

async function submitDeliveryPerson() {
  if (!selectedOrder.value || !deliveryForm.value.name || !deliveryForm.value.phone) {
    return;
  }

  try {
    const response = await ordersApi.updateDeliveryPerson(
      selectedOrder.value._id,
      deliveryForm.value.name,
      deliveryForm.value.phone
    );

    if (response.success) {
      showDeliveryModal.value = false;
      await loadOrders();
      
      // Afficher le lien du livreur
      if (response.data?.deliveryUrl) {
        alert(`Livreur assigné ! Lien: ${response.data.deliveryUrl}`);
      }
    }
  } catch (err: any) {
    console.error('Error assigning delivery person:', err);
    alert(err.message || 'Erreur lors de l\'assignation du livreur');
  }
}

function copyDeliveryLink(token: string) {
  const link = `${frontendUrl.value}/delivery/${token}`;
  navigator.clipboard.writeText(link).then(() => {
    alert('Lien copié dans le presse-papier !');
  }).catch(err => {
    console.error('Error copying link:', err);
    alert('Erreur lors de la copie du lien');
  });
}

// Lifecycle
onMounted(async () => {
  await loadAssistants();
  await Promise.all([
    loadOrders(),
    loadStats()
  ]);
});
</script>

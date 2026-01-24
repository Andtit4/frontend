<template>
  <ModernLayout
    page-title="Détails de la Commande"
    :page-subtitle="order ? `Commande ${order.orderNumber}` : 'Informations complètes'"
    show-back-button
  >
    <div class="space-y-8">
      <!-- Loading State -->
      <div v-if="loading" class="text-center py-20">
        <div class="inline-block animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-[#9c1ffb]"></div>
        <p class="text-gray-600 mt-6 font-medium text-lg">Chargement des détails...</p>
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

      <!-- Order Details -->
      <div v-else-if="order" class="space-y-6">
        <!-- Order Header -->
        <div class="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          <div class="flex items-start justify-between mb-6">
            <div>
              <h2 class="text-3xl font-bold text-gray-900 mb-2">{{ order.orderNumber }}</h2>
              <p class="text-gray-600 font-medium">Créée le {{ formatDate(order.createdAt) }}</p>
            </div>
            <span
              :class="getStatusClass(order.status)"
              class="px-4 py-2 text-sm font-bold rounded-xl"
            >
              {{ getStatusLabel(order.status) }}
            </span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-gray-200">
            <div class="p-4 bg-gray-50 rounded-xl">
              <p class="text-sm font-bold text-gray-600 mb-2">Montant total</p>
              <p class="text-2xl font-bold text-gray-900">{{ formatPrice(order.total) }}</p>
            </div>
            <div class="p-4 bg-gray-50 rounded-xl">
              <p class="text-sm font-bold text-gray-600 mb-2">Devise</p>
              <p class="text-lg font-bold text-gray-900">{{ order.currency || 'FCFA' }}</p>
            </div>
            <div class="p-4 bg-gray-50 rounded-xl">
              <p class="text-sm font-bold text-gray-600 mb-2">Nombre d'articles</p>
              <p class="text-2xl font-bold text-gray-900">{{ order.items?.length || 0 }}</p>
            </div>
          </div>
        </div>

        <!-- Customer Info -->
        <div class="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          <h3 class="text-2xl font-bold text-gray-900 mb-6">Informations Client</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="p-4 bg-gray-50 rounded-xl">
              <p class="text-sm font-bold text-gray-600 mb-2">Nom complet</p>
              <p class="text-base font-bold text-gray-900">
                {{ getCustomerName(order) }}
              </p>
            </div>
            <div class="p-4 bg-gray-50 rounded-xl">
              <p class="text-sm font-bold text-gray-600 mb-2">Email</p>
              <p class="text-base font-bold text-gray-900">{{ order.customer?.email || 'N/A' }}</p>
            </div>
            <div class="p-4 bg-gray-50 rounded-xl">
              <p class="text-sm font-bold text-gray-600 mb-2">Téléphone</p>
              <p class="text-base font-bold text-gray-900">{{ order.customer?.phone || 'N/A' }}</p>
            </div>
            <div class="p-4 bg-gray-50 rounded-xl">
              <p class="text-sm font-bold text-gray-600 mb-2">Adresse</p>
              <p class="text-base font-bold text-gray-900">{{ order.shippingAddress?.address || 'N/A' }}</p>
              <p class="text-sm text-gray-600 mt-1">
                {{ order.shippingAddress?.city }}, {{ order.shippingAddress?.postalCode }}
              </p>
            </div>
          </div>
        </div>

        <!-- Company & Assistant -->
        <div class="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          <h3 class="text-2xl font-bold text-gray-900 mb-6">Entreprise & Assistant</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="p-4 bg-gray-50 rounded-xl">
              <p class="text-sm font-bold text-gray-600 mb-2">Entreprise</p>
              <p class="text-base font-bold text-gray-900">{{ order.assistant?.company?.name || 'N/A' }}</p>
            </div>
            <div class="p-4 bg-gray-50 rounded-xl">
              <p class="text-sm font-bold text-gray-600 mb-2">Assistant</p>
              <p class="text-base font-bold text-gray-900">{{ order.assistant?.name || 'N/A' }}</p>
            </div>
          </div>
        </div>

        <!-- Order Items -->
        <div class="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          <h3 class="text-2xl font-bold text-gray-900 mb-6">Articles de la commande</h3>
          <div v-if="order.items && order.items.length > 0" class="space-y-4">
            <div
              v-for="(item, index) in order.items"
              :key="index"
              class="p-6 bg-gray-50 rounded-xl border-2 border-gray-100 hover:border-[#9c1ffb] transition-all"
            >
              <div class="flex items-start justify-between">
                <div class="flex-1">
                  <p class="text-lg font-bold text-gray-900 mb-2">{{ item.name || item.product?.name || 'Article' }}</p>
                  <p v-if="item.description" class="text-sm text-gray-600 mb-3">{{ item.description }}</p>
                  <div class="flex items-center gap-4 text-sm">
                    <span class="font-medium text-gray-600">Quantité: <span class="font-bold text-gray-900">{{ item.quantity }}</span></span>
                    <span class="font-medium text-gray-600">Prix unitaire: <span class="font-bold text-gray-900">{{ formatPrice(item.price) }}</span></span>
                  </div>
                </div>
                <div class="text-right">
                  <p class="text-xl font-bold text-gray-900">{{ formatPrice(item.price * item.quantity) }}</p>
                </div>
              </div>
            </div>
          </div>
          <p v-else class="text-gray-500 text-center py-8 font-medium">Aucun article</p>
        </div>

        <!-- Shipping Info -->
        <div v-if="order.shippingAddress" class="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          <h3 class="text-2xl font-bold text-gray-900 mb-6">Adresse de livraison</h3>
          <div class="p-6 bg-gray-50 rounded-xl">
            <p class="text-base font-bold text-gray-900 mb-2">{{ order.shippingAddress.address }}</p>
            <p class="text-base text-gray-900">
              {{ order.shippingAddress.city }}, {{ order.shippingAddress.postalCode }}
            </p>
            <p v-if="order.shippingAddress.country" class="text-base text-gray-900 mt-2">
              {{ order.shippingAddress.country }}
            </p>
          </div>
        </div>

        <!-- Tracking Links -->
        <div v-if="order.trackingUrl" class="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          <h3 class="text-2xl font-bold text-gray-900 mb-6">📦 Liens de suivi</h3>
          
          <!-- Client Tracking Link -->
          <div class="mb-6">
            <div class="flex items-center gap-2 mb-3">
              <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              <p class="text-sm font-bold text-blue-900">Lien de suivi client</p>
            </div>
            <div class="flex items-center gap-3 p-4 bg-blue-50 border-2 border-blue-200 rounded-xl">
              <input
                type="text"
                :value="order.trackingUrl"
                readonly
                class="flex-1 px-4 py-2 bg-white border border-blue-200 rounded-lg text-sm text-gray-700 font-mono"
              />
              <button
                @click="copyToClipboard(order.trackingUrl)"
                class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition"
              >
                Copier
              </button>
              <a
                :href="order.trackingUrl"
                target="_blank"
                class="px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg text-sm font-semibold transition"
              >
                Ouvrir
              </a>
            </div>
          </div>

          <!-- Delivery Driver Link (only for delivery orders) -->
          <div v-if="order.deliveryType === 'delivery'">
            <div class="flex items-center gap-2 mb-3">
              <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
              </svg>
              <p class="text-sm font-bold text-green-900">Lien pour le livreur (GPS tracking)</p>
            </div>
            <div class="flex items-center gap-3 p-4 bg-green-50 border-2 border-green-200 rounded-xl">
              <input
                type="text"
                :value="getDriverTrackingUrl(order)"
                readonly
                class="flex-1 px-4 py-2 bg-white border border-green-200 rounded-lg text-sm text-gray-700 font-mono"
              />
              <button
                @click="copyToClipboard(getDriverTrackingUrl(order))"
                class="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-semibold transition"
              >
                Copier
              </button>
              <a
                :href="getDriverTrackingUrl(order)"
                target="_blank"
                class="px-4 py-2 bg-green-100 hover:bg-green-200 text-green-700 rounded-lg text-sm font-semibold transition"
              >
                Ouvrir
              </a>
            </div>
            <p class="text-xs text-green-700 mt-2 ml-1">
              💡 Envoyez ce lien au livreur pour qu'il puisse activer le GPS tracking en temps réel
            </p>
          </div>
        </div>
      </div>
    </div>
  </ModernLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { adminApi } from '@/api';
import ModernLayout from '@/components/layout/ModernLayout.vue';

const route = useRoute();

// State
const loading = ref(true);
const error = ref<string | null>(null);
const order = ref<any>(null);

// Methods
async function loadOrderDetails() {
  loading.value = true;
  error.value = null;

  try {
    const orderId = route.params.id as string;
    const response = await adminApi.getOrderDetails(orderId);

    if (response.success && response.data) {
      order.value = response.data.order || response.data;
    } else {
      error.value = response.error || 'Erreur lors du chargement';
    }
  } catch (err: any) {
    error.value = err.message || 'Erreur lors du chargement';
  } finally {
    loading.value = false;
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

function getDriverTrackingUrl(order: any): string {
  // Le lien du livreur est le trackingUrl avec /delivery/ à la place de /track/
  if (!order.trackingUrl) return '';
  return order.trackingUrl.replace('/track/', '/delivery/');
}

async function copyToClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    alert('Lien copié dans le presse-papiers !');
  } catch (err) {
    console.error('Erreur lors de la copie:', err);
    alert('Erreur lors de la copie du lien');
  }
}

onMounted(() => {
  loadOrderDetails();
});
</script>




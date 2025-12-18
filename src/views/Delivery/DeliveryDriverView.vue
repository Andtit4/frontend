<template>
  <div class="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
    <div v-if="loading" class="flex items-center justify-center h-screen">
      <div class="text-center">
        <div class="inline-block animate-spin rounded-full h-16 w-16 border-b-2 border-purple-600"></div>
        <p class="text-gray-600 mt-4">Chargement...</p>
      </div>
    </div>

    <div v-else-if="error" class="flex items-center justify-center h-screen p-4">
      <div class="bg-red-50 border border-red-200 rounded-lg p-8 max-w-md">
        <h2 class="text-xl font-bold text-red-600 mb-2">Erreur</h2>
        <p class="text-red-700">{{ error }}</p>
      </div>
    </div>

    <div v-else-if="order" class="max-w-2xl mx-auto px-4 py-8">
      <!-- Header -->
      <div class="bg-white rounded-lg shadow-lg p-6 mb-6">
        <div class="flex items-center gap-4 mb-4">
          <div class="bg-purple-100 rounded-full p-3">
            <svg class="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"></path>
            </svg>
          </div>
          <div>
            <h1 class="text-2xl font-bold text-gray-900">Mode Livreur</h1>
            <p class="text-gray-600">Commande #{{ order._id.slice(-8).toUpperCase() }}</p>
          </div>
        </div>

        <div class="flex items-center gap-2 p-3 bg-purple-50 rounded-lg">
          <div
            :class="isTracking ? 'bg-green-500' : 'bg-gray-400'"
            class="w-3 h-3 rounded-full animate-pulse"
          ></div>
          <span class="text-sm font-medium" :class="isTracking ? 'text-green-700' : 'text-gray-600'">
            {{ isTracking ? 'Tracking actif' : 'Tracking désactivé' }}
          </span>
        </div>
      </div>

      <!-- Destination Info -->
      <div class="bg-white rounded-lg shadow-lg p-6 mb-6">
        <h2 class="text-lg font-bold text-gray-900 mb-4">Destination</h2>
        
        <div class="space-y-3">
          <div class="flex items-start gap-3">
            <div class="bg-blue-100 rounded-full p-2 mt-1">
              <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
              </svg>
            </div>
            <div>
              <p class="font-medium text-gray-900">{{ order.customer.firstName }} {{ order.customer.lastName }}</p>
              <a :href="`tel:${order.customer.phone}`" class="text-blue-600 hover:text-blue-700">
                {{ order.customer.phone }}
              </a>
            </div>
          </div>

          <div v-if="order.deliveryAddress" class="flex items-start gap-3">
            <div class="bg-green-100 rounded-full p-2 mt-1">
              <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
              </svg>
            </div>
            <div>
              <p class="text-gray-900">{{ order.deliveryAddress.street }}</p>
              <p class="text-gray-600">{{ order.deliveryAddress.city }} {{ order.deliveryAddress.postalCode }}</p>
              <a
                :href="`https://www.google.com/maps/dir/?api=1&destination=${order.deliveryAddress.coordinates?.latitude},${order.deliveryAddress.coordinates?.longitude}`"
                target="_blank"
                class="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 mt-2 text-sm font-medium"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"></path>
                </svg>
                Ouvrir dans Google Maps
              </a>
            </div>
          </div>
        </div>

        <!-- Products Summary -->
        <div class="mt-4 pt-4 border-t border-gray-200">
          <p class="text-sm font-medium text-gray-700 mb-2">Articles à livrer</p>
          <ul class="space-y-1 text-sm text-gray-600">
            <li v-for="(product, idx) in order.products" :key="idx">
              • {{ product.quantity }}x {{ product.name }}
            </li>
          </ul>
          <p class="mt-2 font-bold text-gray-900">
            Total : {{ order.total.toFixed(2) }} {{ order.currency }}
          </p>
        </div>
      </div>

      <!-- Tracking Controls -->
      <div class="bg-white rounded-lg shadow-lg p-6 mb-6">
        <h2 class="text-lg font-bold text-gray-900 mb-4">🎯 Contrôles</h2>
        
        <div class="space-y-4">
          <!-- Start/Stop Tracking -->
          <button
            @click="toggleTracking"
            :disabled="updatingLocation"
            :class="isTracking ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'"
            class="w-full text-white px-6 py-4 rounded-lg text-lg font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span v-if="updatingLocation" class="inline-block animate-spin mr-2">⏳</span>
            {{ isTracking ? 'Arrêter le tracking' : 'Démarrer le tracking' }}
          </button>

          <!-- GPS Status -->
          <div v-if="currentPosition" class="p-4 bg-blue-50 rounded-lg">
            <p class="text-sm font-medium text-blue-900 mb-2">📡 Position actuelle</p>
            <p class="text-xs text-blue-700">
              Lat: {{ currentPosition.latitude.toFixed(6) }}<br>
              Lng: {{ currentPosition.longitude.toFixed(6) }}<br>
              <span v-if="currentPosition.accuracy">
                Précision: {{ currentPosition.accuracy.toFixed(0) }}m
              </span>
            </p>
            <p class="text-xs text-blue-600 mt-2">
              Dernière mise à jour: {{ lastUpdateTime }}
            </p>
          </div>

          <div v-if="gpsError" class="p-4 bg-red-50 rounded-lg">
            <p class="text-sm font-medium text-red-900">Erreur GPS</p>
            <p class="text-xs text-red-700 mt-1">{{ gpsError }}</p>
          </div>

          <!-- Mark as Delivered -->
          <button
            @click="markAsDelivered"
            class="w-full bg-purple-600 hover:bg-purple-700 text-white px-6 py-4 rounded-lg text-lg font-medium transition"
          >
            Marquer comme livrée
          </button>
        </div>
      </div>

      <!-- Statistics -->
      <div class="bg-white rounded-lg shadow-lg p-6">
        <h2 class="text-lg font-bold text-gray-900 mb-4">📊 Statistiques</h2>
        
        <div class="grid grid-cols-2 gap-4">
          <div class="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4">
            <p class="text-sm text-blue-700 mb-1">Mises à jour</p>
            <p class="text-2xl font-bold text-blue-900">{{ updateCount }}</p>
          </div>
          
          <div class="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4">
            <p class="text-sm text-green-700 mb-1">Durée</p>
            <p class="text-2xl font-bold text-green-900">{{ trackingDuration }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ordersApi, type Order } from '@/api/orders.api';

const route = useRoute();
const router = useRouter();
const token = route.params.token as string;

const order = ref<Order | null>(null);
const loading = ref(true);
const error = ref<string | null>(null);

const isTracking = ref(false);
const currentPosition = ref<{ latitude: number; longitude: number; accuracy?: number } | null>(null);
const gpsError = ref<string | null>(null);
const updatingLocation = ref(false);
const updateCount = ref(0);
const trackingStartTime = ref<Date | null>(null);

let watchId: number | null = null;
let updateInterval: number | null = null;

const lastUpdateTime = computed(() => {
  if (!currentPosition.value) return '--';
  return new Date().toLocaleTimeString('fr-FR');
});

const trackingDuration = computed(() => {
  if (!trackingStartTime.value) return '0min';
  const diff = Date.now() - trackingStartTime.value.getTime();
  const minutes = Math.floor(diff / 60000);
  return `${minutes}min`;
});

async function loadOrder() {
  try {
    const response = await ordersApi.getOrderByToken(token);
    if (response.success && response.data) {
      order.value = response.data.order;
      
      if (order.value.status === 'delivered') {
        error.value = 'Cette commande a déjà été livrée';
      }
    }
  } catch (err: any) {
    error.value = err.message || 'Commande non trouvée';
  } finally {
    loading.value = false;
  }
}

function toggleTracking() {
  if (isTracking.value) {
    stopTracking();
  } else {
    startTracking();
  }
}

function startTracking() {
  gpsError.value = null;

  if (!navigator.geolocation) {
    gpsError.value = 'La géolocalisation n\'est pas supportée par votre navigateur';
    return;
  }

  // Demander la permission et commencer le tracking
  watchId = navigator.geolocation.watchPosition(
    (position) => {
      currentPosition.value = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy
      };
      gpsError.value = null;
    },
    (err) => {
      gpsError.value = `Erreur GPS: ${err.message}`;
      console.error('GPS Error:', err);
    },
    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0
    }
  );

  // Envoyer la position au serveur toutes les 10 secondes
  updateInterval = window.setInterval(async () => {
    if (currentPosition.value) {
      await sendLocationUpdate();
    }
  }, 10000);

  isTracking.value = true;
  trackingStartTime.value = new Date();
}

function stopTracking() {
  if (watchId !== null) {
    navigator.geolocation.clearWatch(watchId);
    watchId = null;
  }

  if (updateInterval !== null) {
    clearInterval(updateInterval);
    updateInterval = null;
  }

  isTracking.value = false;
}

async function sendLocationUpdate() {
  if (!currentPosition.value || updatingLocation.value) return;

  updatingLocation.value = true;
  try {
    await ordersApi.updateDeliveryLocation(token, {
      latitude: currentPosition.value.latitude,
      longitude: currentPosition.value.longitude,
      accuracy: currentPosition.value.accuracy
    });
    updateCount.value++;
  } catch (err: any) {
    console.error('Erreur mise à jour position:', err);
  } finally {
    updatingLocation.value = false;
  }
}

async function markAsDelivered() {
  if (!confirm('Confirmer que la commande a été livrée ?')) return;

  try {
    stopTracking();
    
    if (order.value) {
      await ordersApi.updateOrderStatus(order.value._id, 'delivered' as any);
    }

    alert('Commande marquée comme livrée !');
    router.push('/');
  } catch (err: any) {
    alert('Erreur: ' + err.message);
  }
}

onMounted(() => {
  loadOrder();
});

onUnmounted(() => {
  stopTracking();
});
</script>


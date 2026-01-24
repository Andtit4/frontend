<template>
  <div class="min-h-screen bg-gray-50">
    <div v-if="loading" class="flex items-center justify-center h-screen">
      <div class="text-center">
        <div class="inline-block animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
        <p class="text-gray-600 mt-4">Chargement de votre commande...</p>
      </div>
    </div>

    <div v-else-if="error" class="flex items-center justify-center h-screen">
      <div class="bg-red-50 border border-red-200 rounded-lg p-8 max-w-md">
        <h2 class="text-xl font-bold text-red-600 mb-2">Erreur</h2>
        <p class="text-red-700">{{ error }}</p>
      </div>
    </div>

    <div v-else-if="order" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Header -->
      <div class="bg-white rounded-lg shadow-sm p-6 mb-6">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h1 class="text-2xl font-bold text-gray-900">
              Suivi de commande #{{ order._id.slice(-8).toUpperCase() }}
            </h1>
            <p class="text-gray-600 mt-1">
              Commande passée le {{ new Date(order.createdAt).toLocaleDateString('fr-FR') }}
            </p>
          </div>
          <span
            :class="getStatusColor(order.status)"
            class="px-4 py-2 rounded-full text-sm font-medium"
          >
            {{ getStatusLabel(order.status) }}
          </span>
        </div>

        <!-- Status Timeline -->
        <div class="relative">
          <div class="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>
          <div class="space-y-6">
            <div
              v-for="(step, index) in statusSteps"
              :key="index"
              class="relative flex items-start"
            >
              <div
                :class="step.completed ? 'bg-green-500' : step.current ? 'bg-blue-500' : 'bg-gray-300'"
                class="relative z-10 flex items-center justify-center w-8 h-8 rounded-full"
              >
                <svg v-if="step.completed" class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                </svg>
                <div v-else-if="step.current" class="w-3 h-3 bg-white rounded-full"></div>
              </div>
              <div class="ml-4 flex-1">
                <p :class="step.completed || step.current ? 'text-gray-900 font-medium' : 'text-gray-500'">
                  {{ step.label }}
                </p>
                <p v-if="step.time" class="text-sm text-gray-500 mt-1">
                  {{ new Date(step.time).toLocaleString('fr-FR') }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Left Column: Map -->
        <div class="bg-white rounded-lg shadow-sm p-6">
          <h2 class="text-lg font-bold text-gray-900 mb-4">
            {{ order.deliveryType === 'delivery' ? 'Position en temps réel' : 'Emplacement du magasin' }}
          </h2>
          
          <!-- Map Container -->
          <div 
            id="map" 
            ref="mapContainer"
            class="w-full rounded-lg bg-gray-100" 
            style="height: 400px; min-height: 400px; position: relative;"
          >
            <!-- Loading Spinner for Map -->
            <div v-if="!map && !mapError" class="absolute inset-0 flex items-center justify-center bg-gray-100 rounded-lg">
              <div class="text-center">
                <div class="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
                <p class="text-gray-600 mt-4 text-sm">Chargement de la carte...</p>
              </div>
            </div>
          </div>
          
          <!-- Map Error Message -->
          <div v-if="mapError" class="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p class="text-red-700 text-sm">
              <strong>⚠️ Erreur de chargement de la carte:</strong> {{ mapError }}
            </p>
            <button 
              @click="retryMapInit"
              class="mt-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition"
            >
              Réessayer
            </button>
          </div>

          <!-- Waiting for driver location -->
          <div v-if="order.deliveryType === 'delivery' && order.status === 'delivering' && (!tracking || !tracking.currentLocation)" class="mt-4">
            <div class="flex items-center gap-3 p-4 bg-yellow-50 rounded-lg border-2 border-yellow-200">
              <div class="bg-yellow-100 rounded-full p-2">
                <svg class="w-5 h-5 text-yellow-600 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
              <div>
                <p class="text-sm font-medium text-yellow-900">⏳ En attente de la position du livreur</p>
                <p class="text-xs text-yellow-700 mt-1">Le livreur n'a pas encore activé le GPS tracking</p>
              </div>
            </div>
          </div>

          <!-- Delivery Info -->
          <div v-if="order.deliveryType === 'delivery' && tracking" class="mt-4 space-y-3">
            <div v-if="tracking.deliveryPerson" class="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
              <div class="bg-blue-100 rounded-full p-2">
                <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                </svg>
              </div>
              <div>
                <p class="text-sm font-medium text-gray-900">Livreur</p>
                <p class="text-sm text-gray-600">{{ tracking.deliveryPerson.name }}</p>
              </div>
            </div>

            <div v-if="tracking.estimatedDeliveryTime" class="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
              <div class="bg-green-100 rounded-full p-2">
                <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
              <div>
                <p class="text-sm font-medium text-gray-900">Livraison estimée</p>
                <p class="text-sm text-gray-600">
                  {{ new Date(tracking.estimatedDeliveryTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) }}
                </p>
              </div>
            </div>

            <div v-if="calculatedDistance !== null || tracking.estimatedDistance" class="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
              <div class="bg-purple-100 rounded-full p-2">
                <svg class="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                </svg>
              </div>
              <div>
                <p class="text-sm font-medium text-gray-900">Distance restante</p>
                <p class="text-sm text-gray-600 font-bold">
                  {{ calculatedDistance !== null ? calculatedDistance.toFixed(2) : tracking.estimatedDistance?.toFixed(1) }} km
                </p>
                <p v-if="calculatedDistance && calculatedDistance < 1" class="text-xs text-purple-600 mt-1">
                  📍 Le livreur est proche !
                </p>
              </div>
            </div>

            <!-- Real-time tracking indicator -->
            <div v-if="tracking.currentLocation && order.status === 'delivering'" class="flex items-center gap-3 p-3 bg-orange-50 rounded-lg border-2 border-orange-200">
              <div class="relative">
                <div class="bg-orange-500 rounded-full w-3 h-3 animate-pulse"></div>
                <div class="absolute top-0 left-0 bg-orange-300 rounded-full w-3 h-3 animate-ping"></div>
              </div>
              <p class="text-sm font-medium text-orange-900">
                ⚡ Suivi en temps réel actif
              </p>
            </div>
          </div>

          <!-- Business Location Info -->
          <div v-else-if="order.deliveryType === 'pickup' && businessLocation" class="mt-4 space-y-3">
            <div class="p-4 bg-blue-50 rounded-lg">
              <p class="font-medium text-gray-900 mb-2">Adresse</p>
              <p class="text-gray-700">{{ businessLocation.address }}</p>
              <p class="text-gray-700">{{ businessLocation.city }} {{ businessLocation.postalCode }}</p>
              
              <div v-if="businessLocation.phone" class="mt-3 pt-3 border-t border-blue-100">
                <p class="text-sm text-gray-600">Tél : {{ businessLocation.phone }}</p>
              </div>
              
              <div v-if="businessLocation.businessHours" class="mt-2">
                <p class="text-sm text-gray-600">🕒 {{ businessLocation.businessHours }}</p>
              </div>

              <a
                :href="`https://www.google.com/maps/dir/?api=1&destination=${businessLocation.coordinates.latitude},${businessLocation.coordinates.longitude}`"
                target="_blank"
                class="mt-4 inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"></path>
                </svg>
                Itinéraire
              </a>
            </div>
          </div>
        </div>

        <!-- Right Column: Order Details -->
        <div class="space-y-6">
          <!-- Customer Info -->
          <div class="bg-white rounded-lg shadow-sm p-6">
            <h2 class="text-lg font-bold text-gray-900 mb-4">Informations client</h2>
            <div class="space-y-2">
              <p class="text-gray-700">
                <span class="font-medium">Nom :</span> {{ order.customer.firstName }} {{ order.customer.lastName }}
              </p>
              <p class="text-gray-700">
                <span class="font-medium">Téléphone :</span> {{ order.customer.phone }}
              </p>
              <p v-if="order.customer.email" class="text-gray-700">
                <span class="font-medium">Email :</span> {{ order.customer.email }}
              </p>
            </div>

            <div v-if="order.deliveryAddress" class="mt-4 pt-4 border-t border-gray-200">
              <p class="font-medium text-gray-900 mb-2">Adresse de livraison</p>
              <p class="text-gray-700">{{ order.deliveryAddress.street }}</p>
              <p class="text-gray-700">
                {{ order.deliveryAddress.city }} {{ order.deliveryAddress.postalCode }}
              </p>
            </div>
          </div>

          <!-- Products -->
          <div class="bg-white rounded-lg shadow-sm p-6">
            <h2 class="text-lg font-bold text-gray-900 mb-4">Produits</h2>
            <div class="space-y-4">
              <div
                v-for="(product, index) in order.products"
                :key="index"
                class="flex items-start gap-4 pb-4 border-b border-gray-200 last:border-0"
              >
                <img
                  v-if="product.images && product.images[0]"
                  :src="product.images[0]"
                  :alt="product.name"
                  class="w-16 h-16 object-cover rounded-lg"
                />
                <div class="flex-1">
                  <p class="font-medium text-gray-900">{{ product.name }}</p>
                  <p v-if="product.description" class="text-sm text-gray-600 mt-1">
                    {{ product.description }}
                  </p>
                  <p class="text-sm text-gray-600 mt-1">Quantité : {{ product.quantity }}</p>
                </div>
                <p class="font-medium text-gray-900">
                  {{ (product.price * product.quantity).toFixed(2) }} {{ product.currency }}
                </p>
              </div>
            </div>

            <!-- Total -->
            <div class="mt-4 pt-4 border-t border-gray-200 space-y-2">
              <div class="flex items-center justify-between text-gray-700">
                <span>Sous-total</span>
                <span>{{ order.subtotal.toFixed(2) }} {{ order.currency }}</span>
              </div>
              <div class="flex items-center justify-between text-gray-700">
                <span>Frais de livraison</span>
                <span>{{ order.deliveryFee.toFixed(2) }} {{ order.currency }}</span>
              </div>
              <div class="flex items-center justify-between text-lg font-bold text-gray-900 pt-2 border-t border-gray-200">
                <span>Total</span>
                <span class="text-blue-600">{{ order.total.toFixed(2) }} {{ order.currency }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, nextTick } from 'vue';
import { useRoute } from 'vue-router';
import { ordersApi, type Order, type DeliveryTracking } from '@/api/orders.api';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const route = useRoute();
const token = route.params.token as string;

const order = ref<Order | null>(null);
const tracking = ref<DeliveryTracking | null>(null);
const loading = ref(true);
const error = ref<string | null>(null);
const calculatedDistance = ref<number | null>(null);
const mapError = ref<string | null>(null);
const mapContainer = ref<HTMLElement | null>(null);

let map: L.Map | null = null;
let deliveryMarker: L.Marker | null = null;
let destinationMarker: L.Marker | null = null;
let polyline: L.Polyline | null = null;
let refreshInterval: number | null = null;
let mapInitAttempts = 0;

const businessLocation = computed(() => {
  return (order.value as any)?.assistant?.businessLocation;
});

const statusSteps = computed(() => {
  if (!order.value) return [];

  const steps = [
    {
      label: 'Commande reçue',
      completed: true,
      current: order.value.status === 'pending',
      time: order.value.createdAt
    },
    {
      label: 'Commande confirmée',
      completed: ['confirmed', 'preparing', 'ready', 'delivering', 'delivered'].includes(order.value.status),
      current: order.value.status === 'confirmed',
      time: order.value.confirmedAt
    },
    {
      label: 'En préparation',
      completed: ['preparing', 'ready', 'delivering', 'delivered'].includes(order.value.status),
      current: order.value.status === 'preparing',
      time: null
    }
  ];

  if (order.value.deliveryType === 'pickup') {
    steps.push({
      label: 'Prête à être récupérée',
      completed: ['ready', 'delivered'].includes(order.value.status),
      current: order.value.status === 'ready',
      time: null
    });
  } else {
    steps.push({
      label: 'En cours de livraison',
      completed: ['delivering', 'delivered'].includes(order.value.status),
      current: order.value.status === 'delivering',
      time: null
    });
  }

  steps.push({
    label: order.value.deliveryType === 'pickup' ? 'Récupérée' : 'Livrée',
    completed: order.value.status === 'delivered',
    current: order.value.status === 'delivered',
    time: order.value.deliveredAt
  });

  return steps;
});

async function loadOrder() {
  try {
    const response = await ordersApi.getOrderByToken(token);
    if (response.success && response.data) {
      order.value = response.data.order;
      tracking.value = response.data.tracking;

      // Attendre que Vue ait terminé de mettre à jour le DOM
      await nextTick();
      
      // Attendre un peu plus pour être sûr que le DOM est rendu
      await new Promise(resolve => setTimeout(resolve, 100));

      // Initialiser la carte après avoir chargé les données
      await initMap();
    }
  } catch (err: any) {
    error.value = err.message || 'Commande non trouvée';
  } finally {
    loading.value = false;
  }
}

async function initMap() {
  // Nettoyer la carte existante si elle existe
  if (map) {
    console.log('[Tracking] Removing existing map');
    try {
      map.remove();
    } catch (e) {
      console.warn('[Tracking] Error removing map:', e);
    }
    map = null;
  }

  // Attendre que le DOM soit prêt
  await nextTick();
  await new Promise(resolve => setTimeout(resolve, 300));

  // Utiliser la ref si disponible, sinon getElementById
  const mapElement = mapContainer.value || document.getElementById('map');
  
  console.log('[Tracking] Looking for map element...');
  console.log('[Tracking] Map element (ref):', mapContainer.value);
  console.log('[Tracking] Map element (id):', document.getElementById('map'));
  console.log('[Tracking] Map element selected:', mapElement);
  
  if (!mapElement) {
    mapInitAttempts++;
    console.error('[Tracking] Map element not found in DOM (attempt ' + mapInitAttempts + ')');
    
    // Réessayer jusqu'à 3 fois
    if (mapInitAttempts < 3) {
      mapError.value = `Tentative ${mapInitAttempts}/3 de chargement de la carte...`;
      setTimeout(() => {
        console.log('[Tracking] Retrying map initialization...');
        initMap();
      }, 1000);
      return;
    } else {
      mapError.value = 'Impossible de charger la carte après 3 tentatives. Veuillez recharger la page.';
      return;
    }
  }
  
  console.log('[Tracking] Map element found!');
  mapError.value = null;
  mapInitAttempts = 0;
  
  if (!order.value) {
    console.error('[Tracking] Order data not available');
    mapError.value = 'Données de commande non disponibles';
    return;
  }

  console.log('[Tracking] Initializing map...');
  console.log('[Tracking] Order:', order.value);
  console.log('[Tracking] Tracking:', tracking.value);
  console.log('[Tracking] Map element dimensions:', {
    width: mapElement.offsetWidth,
    height: mapElement.offsetHeight
  });

  // Réinitialiser l'erreur
  mapError.value = null;

  // Créer la carte
  try {
    map = L.map('map', {
      center: [0, 0],
      zoom: 13,
      zoomControl: true,
      scrollWheelZoom: true
    });
    console.log('[Tracking] Map created successfully');
  } catch (error: any) {
    console.error('[Tracking] Error creating map:', error);
    mapError.value = `Impossible d'initialiser la carte: ${error.message}`;
    return;
  }

  // Ajouter les tuiles OpenStreetMap
  try {
    const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
      minZoom: 3
    });
    
    tileLayer.on('tileerror', (error) => {
      console.error('[Tracking] Tile loading error:', error);
    });
    
    tileLayer.on('load', () => {
      console.log('[Tracking] Tiles loaded successfully');
    });
    
    tileLayer.addTo(map);
    console.log('[Tracking] Tile layer added successfully');
  } catch (error: any) {
    console.error('[Tracking] Error adding tiles:', error);
    mapError.value = `Impossible de charger les tuiles de la carte: ${error.message}`;
    return;
  }

  if (order.value.deliveryType === 'delivery' && tracking.value) {
    // Mode livraison : afficher la position du livreur et la destination
    const destinationCoords = order.value.deliveryAddress?.coordinates;
    
    if (destinationCoords) {
      // Marker destination (client)
      const homeIcon = L.divIcon({
        className: 'custom-marker',
        html: '<div style="background: #EF4444; color: white; padding: 10px; border-radius: 50%; box-shadow: 0 4px 12px rgba(239, 68, 68, 0.5); font-size: 24px; width: 50px; height: 50px; display: flex; align-items: center; justify-content: center; font-weight: bold; border: 3px solid white;">🏠</div>',
        iconSize: [50, 50],
        iconAnchor: [25, 50]
      });

      destinationMarker = L.marker([destinationCoords.latitude, destinationCoords.longitude], { icon: homeIcon })
        .addTo(map)
        .bindPopup('<b>📍 Votre adresse</b><br>Point de livraison');
    }

    // Marker livreur (si position disponible)
    if (tracking.value.currentLocation) {
      const deliveryIcon = L.divIcon({
        className: 'custom-marker',
        html: '<div style="background: #10B981; color: white; padding: 10px; border-radius: 50%; box-shadow: 0 4px 12px rgba(16, 185, 129, 0.5); font-size: 20px; width: 50px; height: 50px; display: flex; align-items: center; justify-content: center; font-weight: bold; border: 3px solid white; animation: pulse 2s infinite;">🚴</div>',
        iconSize: [50, 50],
        iconAnchor: [25, 50]
      });

      deliveryMarker = L.marker(
        [tracking.value.currentLocation.latitude, tracking.value.currentLocation.longitude],
        { icon: deliveryIcon }
      )
        .addTo(map);

      // Calculer la distance initiale
      updateDistance();

      // Créer le popup avec la distance
      const popupContent = calculatedDistance.value 
        ? `<b>🚴 Votre livreur</b><br>Position en temps réel<br><small>Distance: ${calculatedDistance.value.toFixed(2)} km</small>`
        : '<b>🚴 Votre livreur</b><br>Position en temps réel';
      deliveryMarker.bindPopup(popupContent);

      // Tracer une ligne entre le livreur et la destination
      if (destinationCoords) {
        polyline = L.polyline([
          [tracking.value.currentLocation.latitude, tracking.value.currentLocation.longitude],
          [destinationCoords.latitude, destinationCoords.longitude]
        ], {
          color: '#3B82F6',
          weight: 3,
          opacity: 0.7,
          dashArray: '10, 10'
        }).addTo(map);
      }

      // Centrer la carte sur les deux points
      if (destinationCoords) {
        const bounds = L.latLngBounds([
          [tracking.value.currentLocation.latitude, tracking.value.currentLocation.longitude],
          [destinationCoords.latitude, destinationCoords.longitude]
        ]);
        map.fitBounds(bounds, { padding: [50, 50] });
      } else {
        map.setView([tracking.value.currentLocation.latitude, tracking.value.currentLocation.longitude], 15);
      }
    } else if (destinationCoords) {
      // Pas encore de position livreur, centrer sur la destination
      map.setView([destinationCoords.latitude, destinationCoords.longitude], 15);
    }
  } else if (order.value.deliveryType === 'pickup' && businessLocation.value) {
    // Mode retrait : afficher l'emplacement du magasin
    const coords = businessLocation.value.coordinates;
    
    const storeIcon = L.divIcon({
      className: 'custom-marker',
      html: '<div style="background: #EF4444; color: white; padding: 10px; border-radius: 50%; box-shadow: 0 2px 8px rgba(0,0,0,0.3);">🏪</div>',
      iconSize: [40, 40],
      iconAnchor: [20, 40]
    });

    L.marker([coords.latitude, coords.longitude], { icon: storeIcon })
      .addTo(map)
      .bindPopup(`<b>${(order.value as any).assistant?.name || 'Magasin'}</b><br>${businessLocation.value.address}`);

    map.setView([coords.latitude, coords.longitude], 15);
  }
}

// Calculer la distance entre deux coordonnées GPS (formule de Haversine)
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Rayon de la Terre en km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function updateDistance() {
  if (!tracking.value?.currentLocation || !order.value?.deliveryAddress?.coordinates) {
    calculatedDistance.value = null;
    return;
  }

  const distance = calculateDistance(
    tracking.value.currentLocation.latitude,
    tracking.value.currentLocation.longitude,
    order.value.deliveryAddress.coordinates.latitude,
    order.value.deliveryAddress.coordinates.longitude
  );

  calculatedDistance.value = distance;
}

function updateDeliveryMarker() {
  if (!tracking.value?.currentLocation || !deliveryMarker || !map) return;

  const newPos = new L.LatLng(
    tracking.value.currentLocation.latitude,
    tracking.value.currentLocation.longitude
  );

  deliveryMarker.setLatLng(newPos);

  // Mettre à jour la polyline
  if (polyline && order.value?.deliveryAddress?.coordinates) {
    polyline.setLatLngs([
      newPos,
      [order.value.deliveryAddress.coordinates.latitude, order.value.deliveryAddress.coordinates.longitude]
    ]);
  }

  // Mettre à jour la distance
  updateDistance();

  // Mettre à jour le popup du livreur avec la nouvelle distance
  if (calculatedDistance.value !== null) {
    const popupContent = `<b>🚴 Votre livreur</b><br>Position en temps réel<br><small>Distance: ${calculatedDistance.value.toFixed(2)} km</small>`;
    deliveryMarker.setPopupContent(popupContent);
  }

  // Recentrer la carte pour inclure les deux marqueurs
  if (order.value?.deliveryAddress?.coordinates) {
    const bounds = L.latLngBounds([
      newPos,
      [order.value.deliveryAddress.coordinates.latitude, order.value.deliveryAddress.coordinates.longitude]
    ]);
    map.fitBounds(bounds, { padding: [50, 50] });
  }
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

function retryMapInit() {
  console.log('[Tracking] Manual retry requested');
  mapError.value = null;
  mapInitAttempts = 0;
  initMap();
}

onMounted(async () => {
  await loadOrder();

  // Rafraîchir la position toutes les 10 secondes si en livraison
  if (order.value?.status === 'delivering') {
    refreshInterval = window.setInterval(async () => {
      const response = await ordersApi.getOrderByToken(token);
      if (response.success && response.data) {
        tracking.value = response.data.tracking;
        updateDeliveryMarker();
      }
    }, 10000);
  }
});

onUnmounted(() => {
  if (map) {
    map.remove();
    map = null;
  }
  if (refreshInterval) {
    clearInterval(refreshInterval);
  }
});
</script>

<style scoped>
/* Styles pour le conteneur de la carte */
#map {
  position: relative;
  z-index: 0;
}

/* Fix pour les icônes Leaflet */
:deep(.leaflet-marker-icon) {
  background: none;
  border: none;
}

/* Styles pour la carte Leaflet */
:deep(.leaflet-container) {
  height: 100%;
  width: 100%;
  border-radius: 0.5rem;
}

:deep(.leaflet-control-zoom) {
  border: 2px solid rgba(0,0,0,0.1);
  border-radius: 8px;
}

:deep(.leaflet-control-zoom a) {
  width: 36px;
  height: 36px;
  line-height: 36px;
  font-size: 20px;
}

:deep(.leaflet-popup-content-wrapper) {
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

/* Animation pour l'icône du livreur */
@keyframes pulse {
  0%, 100% {
    box-shadow: 0 4px 12px rgba(16, 185, 129, 0.5);
  }
  50% {
    box-shadow: 0 4px 20px rgba(16, 185, 129, 0.8);
    transform: scale(1.05);
  }
}
</style>


<template>
  <ModernLayout
    page-title="Plans d'abonnement"
    page-subtitle="Choisissez le plan qui correspond à vos besoins"
  >
    <div class="space-y-12">
      <!-- Current Subscription Info -->
      <div v-if="currentSubscription" class="bg-gradient-to-br from-[#9c1ffb] to-purple-700 rounded-2xl shadow-xl p-8 text-white">
        <div class="flex items-center justify-between">
          <div>
            <h3 class="text-xl font-bold mb-2">Votre abonnement actuel</h3>
            <p class="text-2xl font-bold">{{ getPlanName(currentSubscription.plan) }}</p>
            <p class="text-white/80 mt-1">Statut: {{ getStatusLabel(currentSubscription.status) }}</p>
          </div>
          <button
            @click="$router.push('/profile')"
            class="px-6 py-3 bg-white text-[#9c1ffb] rounded-xl hover:bg-gray-100 transition font-bold"
          >
            Voir mon profil
          </button>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="text-center py-20">
        <div class="inline-block animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-[#9c1ffb]"></div>
        <p class="text-gray-600 mt-6 font-medium text-lg">Chargement des plans...</p>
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

      <!-- Plans Grid -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <div
          v-for="plan in plans"
          :key="plan._id"
          :class="[
            'relative bg-white rounded-2xl shadow-xl border-2 p-8 transition-all duration-300',
            isCurrentPlan(plan) 
              ? 'border-[#9c1ffb] scale-105 shadow-2xl' 
              : 'border-gray-100 hover:border-[#9c1ffb] hover:shadow-2xl',
            isPopularPlan(plan) ? 'ring-4 ring-purple-200' : ''
          ]"
        >
          <!-- Popular Badge -->
          <div v-if="isPopularPlan(plan)" class="absolute -top-4 left-1/2 transform -translate-x-1/2">
            <span class="bg-gradient-to-r from-[#9c1ffb] to-purple-600 text-white px-4 py-1 rounded-full text-xs font-bold shadow-lg">
              Populaire
            </span>
          </div>

          <!-- Current Plan Badge -->
          <div v-if="isCurrentPlan(plan)" class="absolute -top-4 right-4">
            <span class="bg-green-500 text-white px-4 py-1 rounded-full text-xs font-bold shadow-lg">
              Actuel
            </span>
          </div>

          <!-- Plan Header -->
          <div class="text-center mb-8">
            <h3 class="text-2xl font-bold text-gray-900 mb-2">{{ plan.name }}</h3>
            <p class="text-gray-600 text-sm mb-6">{{ plan.description }}</p>
            <div class="mb-4">
              <span class="text-5xl font-bold text-gray-900">{{ formatPrice(plan.price) }}</span>
            </div>
            <p class="text-sm text-gray-500">
              /{{ plan.interval === 'month' ? 'mois' : 'an' }}
            </p>
          </div>

          <!-- Features -->
          <div class="space-y-4 mb-8">
            <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <svg class="w-5 h-5 text-[#9c1ffb] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
              </svg>
              <span class="text-sm font-medium text-gray-900">
                {{ plan.features.maxAssistants === -1 ? 'Assistants illimités' : `${plan.features.maxAssistants} assistant(s)` }}
              </span>
            </div>
            <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <svg class="w-5 h-5 text-[#9c1ffb] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
              </svg>
              <span class="text-sm font-medium text-gray-900">
                {{ plan.features.maxConversations === -1 ? 'Conversations illimitées' : `${plan.features.maxConversations} conversations` }}
              </span>
            </div>
            <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <svg class="w-5 h-5 text-[#9c1ffb] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
              </svg>
              <span class="text-sm font-medium text-gray-900">
                {{ plan.features.maxDocuments === -1 ? 'Documents illimités' : `${plan.features.maxDocuments} documents` }}
              </span>
            </div>
            <div v-if="plan.features.fileUpload" class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <svg class="w-5 h-5 text-[#9c1ffb] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
              </svg>
              <span class="text-sm font-medium text-gray-900">Upload de fichiers</span>
            </div>
            <div v-if="plan.features.customBranding" class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <svg class="w-5 h-5 text-[#9c1ffb] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
              </svg>
              <span class="text-sm font-medium text-gray-900">Branding personnalisé</span>
            </div>
            <div v-if="plan.features.analyticsAccess" class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <svg class="w-5 h-5 text-[#9c1ffb] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
              </svg>
              <span class="text-sm font-medium text-gray-900">Accès analytiques</span>
            </div>
            <div v-if="plan.features.prioritySupport" class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <svg class="w-5 h-5 text-[#9c1ffb] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
              </svg>
              <span class="text-sm font-medium text-gray-900">Support prioritaire</span>
            </div>
          </div>

          <!-- CTA Button -->
          <button
            @click="handleSubscribe(plan)"
            :disabled="isCurrentPlan(plan) || processingPlanId === plan._id"
            :class="[
              'w-full px-6 py-4 rounded-xl font-bold transition shadow-lg',
              isCurrentPlan(plan)
                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-[#9c1ffb] to-purple-600 hover:from-[#8a1ae0] hover:to-purple-700 text-white shadow-purple-500/30'
            ]"
          >
            <span v-if="processingPlanId === plan._id" class="flex items-center justify-center gap-2">
              <svg class="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Traitement...
            </span>
            <span v-else-if="isCurrentPlan(plan)">Plan actuel</span>
            <span v-else>S'abonner</span>
          </button>
        </div>
      </div>
    </div>
  </ModernLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeMount } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { userApi, type Subscription } from '@/api';
import ModernLayout from '@/components/layout/ModernLayout.vue';
import type { SubscriptionPlanModel } from '@/api/admin.api';

const route = useRoute();
const router = useRouter();

// State
const loading = ref(true);
const error = ref<string | null>(null);
const plans = ref<SubscriptionPlanModel[]>([]);
const currentSubscription = ref<Subscription | null>(null);
const processingPlanId = ref<string | null>(null);

// Methods
async function loadData() {
  loading.value = true;
  error.value = null;

  try {
    const [plansResponse, subscriptionResponse] = await Promise.all([
      userApi.getPlans(),
      userApi.getSubscription().catch(() => ({ success: false, data: null }))
    ]);

    if (plansResponse.success && plansResponse.data) {
      // Filtrer uniquement les plans actifs
      plans.value = plansResponse.data.plans.filter((p: SubscriptionPlanModel) => p.isActive);
    } else {
      error.value = plansResponse.error || 'Erreur lors du chargement des plans';
    }

    if (subscriptionResponse.success && subscriptionResponse.data) {
      currentSubscription.value = subscriptionResponse.data.subscription;
    }
  } catch (err: any) {
    error.value = err.message || 'Erreur lors du chargement';
  } finally {
    loading.value = false;
  }
}

async function handleSubscribe(plan: SubscriptionPlanModel) {
  if (isCurrentPlan(plan)) return;

  processingPlanId.value = plan._id;

  try {
    const response = await userApi.createCheckoutSession(plan._id);

    if (response.success && response.data?.checkoutUrl) {
      // Rediriger vers Stripe Checkout
      window.location.href = response.data.checkoutUrl;
    } else {
      alert('Erreur: ' + (response.error || 'Impossible de créer la session de paiement'));
      processingPlanId.value = null;
    }
  } catch (err: any) {
    alert('Erreur: ' + err.message);
    processingPlanId.value = null;
  }
}

function isCurrentPlan(plan: SubscriptionPlanModel): boolean {
  if (!currentSubscription.value) return false;
  // Vérifier si le plan actuel correspond au slug ou au nom
  return currentSubscription.value.plan === plan.slug || 
         currentSubscription.value.plan === plan.name.toLowerCase();
}

function isPopularPlan(plan: SubscriptionPlanModel): boolean {
  // Marquer le plan avec le prix moyen comme populaire
  if (plans.value.length < 2) return false;
  const sortedPlans = [...plans.value].sort((a, b) => a.price - b.price);
  const middleIndex = Math.floor(sortedPlans.length / 2);
  return plan._id === sortedPlans[middleIndex]?._id;
}

function getPlanName(plan: string): string {
  const labels: Record<string, string> = {
    free: 'Gratuit',
    basic: 'Basic',
    pro: 'Pro',
    business: 'Business'
  };
  return labels[plan] || plan;
}

function formatPrice(amount: number): string {
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount) + ' F CFA';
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

// Vérifier le retour de Stripe
onBeforeMount(async () => {
  const success = route.query.success === 'true';
  const canceled = route.query.canceled === 'true';
  const sessionId = route.query.session_id as string;

  if (success && sessionId) {
    // Vérifier la session Stripe et mettre à jour l'abonnement
    try {
      const response = await userApi.verifySession(sessionId);
      
      if (response.success && response.data?.paid) {
        // Recharger les données pour afficher l'abonnement mis à jour
        await loadData();
        alert('Abonnement activé avec succès !');
      } else {
        alert('Le paiement n\'a pas encore été confirmé. Veuillez patienter quelques instants.');
        // Recharger quand même les données
        await loadData();
      }
    } catch (err: any) {
      console.error('Erreur lors de la vérification de la session:', err);
      alert('Erreur lors de la vérification du paiement. Veuillez rafraîchir la page.');
      // Recharger les données quand même
      await loadData();
    }
    
    // Nettoyer l'URL
    router.replace('/pricing');
  } else if (canceled) {
    alert('Paiement annulé');
    // Nettoyer l'URL
    router.replace('/pricing');
  }
});

onMounted(() => {
  loadData();
});
</script>


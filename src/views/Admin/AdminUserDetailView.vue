<template>
  <ModernLayout
    page-title="Détails de l'utilisateur"
    :page-subtitle="details ? `${details.user.firstName} ${details.user.lastName}` : ''"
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

      <!-- Content -->
      <div v-else-if="details" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Left Column -->
        <div class="lg:col-span-2 space-y-6">
          <!-- User Info Card -->
          <div class="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
            <div class="flex items-start justify-between mb-6">
              <div class="flex items-center gap-6">
                <div class="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 text-white flex items-center justify-center text-3xl font-bold shadow-lg">
                  {{ getUserInitials(details.user) }}
                </div>
                <div>
                  <h2 class="text-3xl font-bold text-gray-900 mb-1">
                    {{ details.user.firstName }} {{ details.user.lastName }}
                  </h2>
                  <p class="text-lg text-gray-600 mb-2">{{ details.user.email }}</p>
                  <p class="text-sm text-gray-500 font-medium">
                    Inscrit le {{ formatDate(details.user.createdAt) }}
                  </p>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-6 border-t border-gray-200 pt-6">
              <div class="p-4 bg-gray-50 rounded-xl">
                <p class="text-sm font-medium text-gray-600 mb-2">Entreprise</p>
                <p class="text-lg font-bold text-gray-900">{{ details.user.company.name }}</p>
              </div>
              <div class="p-4 bg-gray-50 rounded-xl">
                <p class="text-sm font-medium text-gray-600 mb-2">Rôle</p>
                <select
                  v-model="selectedRole"
                  @change="updateRole"
                  class="w-full px-4 py-2 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-white font-semibold"
                >
                  <option value="user">Utilisateur</option>
                  <option value="admin">Admin</option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </div>
              <div class="p-4 bg-gray-50 rounded-xl">
                <p class="text-sm font-medium text-gray-600 mb-2">Statut</p>
                <button
                  @click="toggleStatus"
                  :class="details.user.isActive ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-red-100 text-red-700 hover:bg-red-200'"
                  class="px-4 py-2 rounded-xl text-sm font-bold transition"
                >
                  {{ details.user.isActive ? 'Actif' : 'Inactif' }}
                </button>
              </div>
              <div class="p-4 bg-gray-50 rounded-xl">
                <p class="text-sm font-medium text-gray-600 mb-2">Email vérifié</p>
                <span
                  :class="details.user.emailVerified ? 'text-green-600' : 'text-red-600'"
                  class="text-lg font-bold"
                >
                  {{ details.user.emailVerified ? 'Oui' : 'Non' }}
                </span>
              </div>
            </div>

            <div class="mt-6 pt-6 border-t border-gray-200">
              <button
                @click="confirmDelete"
                class="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 transition font-bold shadow-lg"
              >
                Supprimer l'utilisateur
              </button>
            </div>
          </div>

          <!-- Assistants -->
          <div class="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
            <h3 class="text-2xl font-bold text-gray-900 mb-6">
              Assistants ({{ details.assistants.length }})
            </h3>
            <div v-if="details.assistants.length > 0" class="space-y-3">
              <div
                v-for="assistant in details.assistants"
                :key="assistant._id"
                class="flex items-center justify-between p-4 border-2 border-gray-100 rounded-xl hover:border-[#9c1ffb] hover:shadow-lg transition-all"
              >
                <div>
                  <p class="font-bold text-gray-900">{{ assistant.name }}</p>
                  <p class="text-sm text-gray-600 font-medium">{{ getDomainLabel(assistant.domain) }}</p>
                </div>
                <div class="text-right">
                  <p class="text-sm font-bold text-gray-900">
                    {{ assistant.totalConversations }} conversations
                  </p>
                  <p class="text-xs text-gray-600">{{ assistant.totalMessages }} messages</p>
                  <span
                    :class="assistant.isPublished ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'"
                    class="inline-block mt-2 px-3 py-1 text-xs font-bold rounded-xl"
                  >
                    {{ assistant.isPublished ? 'Publié' : 'Brouillon' }}
                  </span>
                </div>
              </div>
            </div>
            <p v-else class="text-gray-500 text-center py-8 font-medium">Aucun assistant créé</p>
          </div>

          <!-- Recent Conversations -->
          <div class="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
            <h3 class="text-2xl font-bold text-gray-900 mb-6">
              Conversations récentes
            </h3>
            <div v-if="details.conversations.length > 0" class="space-y-3">
              <div
                v-for="conv in details.conversations"
                :key="conv._id"
                class="flex items-center justify-between p-4 border-2 border-gray-100 rounded-xl hover:border-purple-200 hover:shadow-lg transition-all"
              >
                <div>
                  <p class="font-bold text-gray-900">{{ conv.assistant?.name }}</p>
                  <p class="text-sm text-gray-600 font-medium">{{ conv.messages.length }} messages</p>
                </div>
                <div class="text-right">
                  <p class="text-xs text-gray-500 font-medium">{{ formatDate(conv.createdAt) }}</p>
                  <span
                    :class="conv.status === 'active' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'"
                    class="inline-block mt-2 px-3 py-1 text-xs font-bold rounded-xl"
                  >
                    {{ conv.status }}
                  </span>
                </div>
              </div>
            </div>
            <p v-else class="text-gray-500 text-center py-8 font-medium">Aucune conversation</p>
          </div>
        </div>

        <!-- Right Column - Subscription -->
        <div>
          <div class="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 sticky top-6">
            <h3 class="text-2xl font-bold text-gray-900 mb-6">Abonnement</h3>
            
            <div v-if="details.subscription" class="space-y-6">
              <!-- Current Plan Display -->
              <div class="bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-2xl p-6">
                <p class="text-xs text-blue-600 font-bold uppercase mb-2">Plan actuel</p>
                <p class="text-2xl font-bold text-blue-900 mb-3">{{ getPlanLabel(details.subscription.plan) }}</p>
                <span
                  :class="details.subscription.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
                  class="inline-block px-3 py-1.5 text-xs font-bold rounded-xl"
                >
                  {{ getStatusLabel(details.subscription.status) }}
                </span>
              </div>

              <!-- Assigned Plans Selector -->
              <div class="pt-4 border-t border-gray-200">
                <h4 class="text-sm font-bold text-gray-900 uppercase mb-4">Changer de plan</h4>
                
                <div v-if="loadingPlans" class="text-center py-6">
                  <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-200 border-t-[#9c1ffb]"></div>
                  <p class="text-xs text-gray-600 mt-3 font-medium">Chargement des plans...</p>
                </div>
                
                <div v-else-if="availablePlans.length > 0">
                  <label class="block text-sm font-bold text-gray-900 mb-2">Plans enregistrés</label>
                  <select
                    v-model="selectedPlanId"
                    class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-white font-semibold"
                    @change="updatePlanFromList"
                  >
                    <option value="">-- Sélectionner un plan --</option>
                    <option v-for="plan in availablePlans" :key="plan._id" :value="plan._id">
                      {{ plan.name }} - {{ formatPrice(plan.price) }}/{{ plan.interval === 'month' ? 'mois' : 'an' }}
                    </option>
                  </select>
                  <p class="text-xs text-gray-600 mt-3 font-medium">
                    Les limites et fonctionnalités du plan seront appliquées automatiquement
                  </p>
                </div>
                
                <div v-else class="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4">
                  <p class="text-sm text-yellow-800 font-medium">
                    Aucun plan disponible. 
                    <router-link to="/admin/plans" class="font-bold underline hover:text-yellow-900">
                      Créez un plan d'abonnement
                    </router-link>
                  </p>
                </div>

                <!-- Manual Plan Selector (Fallback) -->
                <div class="mt-6">
                  <label class="block text-sm font-bold text-gray-900 mb-2">Ou choisir un plan par défaut</label>
                  <select
                    v-model="selectedPlan"
                    @change="updatePlan"
                    class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-white font-semibold"
                  >
                    <option value="free">Gratuit</option>
                    <option value="basic">Basic</option>
                    <option value="pro">Pro</option>
                  </select>
                </div>
              </div>

              <!-- Usage -->
              <div class="space-y-4 pt-6 border-t border-gray-200">
                <h4 class="text-sm font-bold text-gray-900 uppercase">Utilisation</h4>
                
                <div>
                  <div class="flex justify-between text-sm mb-1">
                    <span class="text-gray-600">Assistants</span>
                    <span class="font-medium">
                      {{ details.subscription.usage.assistants }} / 
                      {{ details.subscription.features.maxAssistants === -1 ? '∞' : details.subscription.features.maxAssistants }}
                    </span>
                  </div>
                  <div class="w-full bg-gray-200 rounded-full h-2">
                    <div
                      :style="{ width: getUsagePercentage(details.subscription.usage.assistants, details.subscription.features.maxAssistants) + '%' }"
                      class="bg-blue-500 h-2 rounded-full"
                    ></div>
                  </div>
                </div>

                <div>
                  <div class="flex justify-between text-sm mb-1">
                    <span class="text-gray-600">Conversations</span>
                    <span class="font-medium">
                      {{ details.subscription.usage.conversations }} / 
                      {{ details.subscription.features.maxConversations === -1 ? '∞' : details.subscription.features.maxConversations }}
                    </span>
                  </div>
                  <div class="w-full bg-gray-200 rounded-full h-2">
                    <div
                      :style="{ width: getUsagePercentage(details.subscription.usage.conversations, details.subscription.features.maxConversations) + '%' }"
                      class="bg-green-500 h-2 rounded-full"
                    ></div>
                  </div>
                </div>

                <div>
                  <div class="flex justify-between text-sm mb-1">
                    <span class="text-gray-600">Documents</span>
                    <span class="font-medium">
                      {{ details.subscription.usage.documents }} / 
                      {{ details.subscription.features.maxDocuments === -1 ? '∞' : details.subscription.features.maxDocuments }}
                    </span>
                  </div>
                  <div class="w-full bg-gray-200 rounded-full h-2">
                    <div
                      :style="{ width: getUsagePercentage(details.subscription.usage.documents, details.subscription.features.maxDocuments) + '%' }"
                      class="bg-purple-500 h-2 rounded-full"
                    ></div>
                  </div>
                </div>
              </div>

              <!-- Features -->
              <div class="space-y-3 pt-6 border-t border-gray-200">
                <h4 class="text-sm font-bold text-gray-900 uppercase mb-3">Fonctionnalités</h4>
                <div class="space-y-2 text-sm">
                  <div class="flex items-center gap-3 p-2 bg-gray-50 rounded-lg">
                    <span :class="details.subscription.features.fileUpload ? 'text-green-600' : 'text-gray-400'" class="text-lg font-bold">
                      {{ details.subscription.features.fileUpload ? '✓' : '✗' }}
                    </span>
                    <span class="font-medium">Upload de fichiers</span>
                  </div>
                  <div class="flex items-center gap-3 p-2 bg-gray-50 rounded-lg">
                    <span :class="details.subscription.features.customBranding ? 'text-green-600' : 'text-gray-400'" class="text-lg font-bold">
                      {{ details.subscription.features.customBranding ? '✓' : '✗' }}
                    </span>
                    <span class="font-medium">Branding personnalisé</span>
                  </div>
                  <div class="flex items-center gap-3 p-2 bg-gray-50 rounded-lg">
                    <span :class="details.subscription.features.analyticsAccess ? 'text-green-600' : 'text-gray-400'" class="text-lg font-bold">
                      {{ details.subscription.features.analyticsAccess ? '✓' : '✗' }}
                    </span>
                    <span class="font-medium">Accès analytiques</span>
                  </div>
                  <div class="flex items-center gap-3 p-2 bg-gray-50 rounded-lg">
                    <span :class="details.subscription.features.prioritySupport ? 'text-green-600' : 'text-gray-400'" class="text-lg font-bold">
                      {{ details.subscription.features.prioritySupport ? '✓' : '✗' }}
                    </span>
                    <span class="font-medium">Support prioritaire</span>
                  </div>
                </div>
              </div>

            </div>
            <p v-else class="text-gray-500 font-medium text-center py-4">Aucun abonnement</p>
          </div>
        </div>
      </div>
    </div>
  </ModernLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { adminApi, type UserDetails, type SubscriptionPlanModel } from '@/api/admin.api';
import ModernLayout from '@/components/layout/ModernLayout.vue';

const route = useRoute();
const router = useRouter();

// State
const loading = ref(true);
const loadingPlans = ref(true);
const error = ref<string | null>(null);
const details = ref<UserDetails | null>(null);
const selectedRole = ref('');
const selectedPlan = ref('');
const selectedPlanId = ref('');
const availablePlans = ref<SubscriptionPlanModel[]>([]);

// Methods
async function loadDetails() {
  loading.value = true;
  loadingPlans.value = true;
  error.value = null;

  try {
    const userId = route.params.id as string;
    const [userResponse, plansResponse] = await Promise.all([
      adminApi.getUserDetails(userId),
      adminApi.getPlans()
    ]);

    if (userResponse.success && userResponse.data) {
      details.value = userResponse.data;
      selectedRole.value = details.value.user.role;
      selectedPlan.value = details.value.subscription?.plan || 'free';
    } else {
      error.value = userResponse.error || 'Erreur lors du chargement';
    }

    if (plansResponse.success && plansResponse.data) {
      // Ne montrer que les plans actifs
      availablePlans.value = plansResponse.data.plans.filter(p => p.isActive);
      console.log(`✅ ${availablePlans.value.length} plan(s) disponible(s):`, availablePlans.value.map(p => p.name));
    } else {
      console.warn('⚠️ Aucun plan disponible ou erreur:', plansResponse.error);
    }
  } catch (err: any) {
    error.value = err.message || 'Erreur lors du chargement';
    console.error('❌ Erreur chargement:', err);
  } finally {
    loading.value = false;
    loadingPlans.value = false;
  }
}

async function updateRole() {
  if (!details.value) return;

  try {
    const response = await adminApi.updateUserRole(details.value.user._id, selectedRole.value);
    if (response.success) {
      alert('Rôle modifié avec succès');
      loadDetails();
    }
  } catch (err: any) {
    alert('Erreur: ' + err.message);
    selectedRole.value = details.value.user.role;
  }
}

async function toggleStatus() {
  if (!details.value) return;

  try {
    const response = await adminApi.updateUserStatus(
      details.value.user._id,
      !details.value.user.isActive
    );
    if (response.success) {
      loadDetails();
    }
  } catch (err: any) {
    alert('Erreur: ' + err.message);
  }
}

async function updatePlan() {
  if (!details.value?.subscription) return;

  try {
    const response = await adminApi.updateSubscription(details.value.subscription._id, {
      plan: selectedPlan.value
    });
    if (response.success) {
      alert('Plan modifié avec succès. Les fonctionnalités ont été mises à jour.');
      loadDetails();
    }
  } catch (err: any) {
    alert('Erreur: ' + err.message);
  }
}

async function updatePlanFromList() {
  if (!details.value?.subscription || !selectedPlanId.value) return;

  try {
    const response = await adminApi.updateSubscription(details.value.subscription._id, {
      planId: selectedPlanId.value
    });
    if (response.success) {
      alert('Plan modifié avec succès ! Les fonctionnalités du plan ont été appliquées automatiquement.');
      selectedPlanId.value = '';
      loadDetails();
    }
  } catch (err: any) {
    alert('Erreur: ' + err.message);
    selectedPlanId.value = '';
  }
}

function confirmDelete() {
  if (!details.value) return;

  if (confirm(`Êtes-vous sûr de vouloir supprimer ${details.value.user.firstName} ${details.value.user.lastName} ?`)) {
    deleteUser();
  }
}

async function deleteUser() {
  if (!details.value) return;

  try {
    const response = await adminApi.deleteUser(details.value.user._id);
    if (response.success) {
      alert('Utilisateur supprimé');
      router.push('/admin/users');
    }
  } catch (err: any) {
    alert('Erreur: ' + err.message);
  }
}

function formatPrice(amount: number): string {
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount) + ' F CFA';
}

function getUserInitials(user: any): string {
  return `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
}

function getDomainLabel(domain: string): string {
  const labels: Record<string, string> = {
    'customer-support': 'Support',
    'sales': 'Ventes',
    'technical': 'Technique',
    'education': 'Éducation'
  };
  return labels[domain] || domain;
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

function getPlanLabel(plan: string): string {
  const labels: Record<string, string> = {
    free: 'Gratuit',
    basic: 'Basic',
    pro: 'Pro'
  };
  return labels[plan] || plan.charAt(0).toUpperCase() + plan.slice(1);
}

function getUsagePercentage(used: number, max: number): number {
  if (max === -1) return 0;
  return Math.min((used / max) * 100, 100);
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
  loadDetails();
});
</script>


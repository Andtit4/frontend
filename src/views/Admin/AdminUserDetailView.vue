<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-7xl mx-auto px-4">
      <!-- Header -->
      <div class="mb-8">
        <button
          @click="$router.push('/admin/users')"
          class="text-blue-600 hover:text-blue-700 flex items-center gap-2 mb-4"
        >
          ← Retour aux utilisateurs
        </button>
        <h1 class="text-3xl font-bold text-gray-900">Détails de l'utilisateur</h1>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="flex justify-center items-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        {{ error }}
      </div>

      <!-- Content -->
      <div v-else-if="details" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Left Column -->
        <div class="lg:col-span-2 space-y-6">
          <!-- User Info Card -->
          <div class="bg-white rounded-xl shadow-sm p-6">
            <div class="flex items-start justify-between mb-6">
              <div class="flex items-center gap-4">
                <div class="w-16 h-16 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-2xl font-bold">
                  {{ getUserInitials(details.user) }}
                </div>
                <div>
                  <h2 class="text-2xl font-bold text-gray-900">
                    {{ details.user.firstName }} {{ details.user.lastName }}
                  </h2>
                  <p class="text-gray-600">{{ details.user.email }}</p>
                  <p class="text-sm text-gray-500 mt-1">
                    Inscrit le {{ formatDate(details.user.createdAt) }}
                  </p>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4 border-t pt-4">
              <div>
                <p class="text-sm text-gray-500">Entreprise</p>
                <p class="font-medium text-gray-900">{{ details.user.company.name }}</p>
              </div>
              <div>
                <p class="text-sm text-gray-500">Rôle</p>
                <div class="mt-1">
                  <select
                    v-model="selectedRole"
                    @change="updateRole"
                    class="px-3 py-1 border border-gray-300 rounded text-sm"
                  >
                    <option value="user">Utilisateur</option>
                    <option value="admin">Admin</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                </div>
              </div>
              <div>
                <p class="text-sm text-gray-500">Statut</p>
                <button
                  @click="toggleStatus"
                  :class="details.user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
                  class="mt-1 px-3 py-1 rounded text-sm font-medium hover:opacity-80 transition"
                >
                  {{ details.user.isActive ? 'Actif' : 'Inactif' }}
                </button>
              </div>
              <div>
                <p class="text-sm text-gray-500">Email vérifié</p>
                <span
                  :class="details.user.emailVerified ? 'text-green-600' : 'text-red-600'"
                  class="font-medium"
                >
                  {{ details.user.emailVerified ? 'Oui' : 'Non' }}
                </span>
              </div>
            </div>

            <div class="mt-6 pt-4 border-t">
              <button
                @click="confirmDelete"
                class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
              >
                Supprimer l'utilisateur
              </button>
            </div>
          </div>

          <!-- Assistants -->
          <div class="bg-white rounded-xl shadow-sm p-6">
            <h3 class="text-xl font-semibold text-gray-900 mb-4">
              Assistants ({{ details.assistants.length }})
            </h3>
            <div v-if="details.assistants.length > 0" class="space-y-3">
              <div
                v-for="assistant in details.assistants"
                :key="assistant._id"
                class="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
              >
                <div>
                  <p class="font-medium text-gray-900">{{ assistant.name }}</p>
                  <p class="text-sm text-gray-600">{{ getDomainLabel(assistant.domain) }}</p>
                </div>
                <div class="text-right">
                  <p class="text-sm font-medium text-gray-900">
                    {{ assistant.totalConversations }} conversations
                  </p>
                  <p class="text-xs text-gray-600">{{ assistant.totalMessages }} messages</p>
                  <span
                    :class="assistant.isPublished ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'"
                    class="inline-block mt-1 px-2 py-0.5 text-xs rounded-full"
                  >
                    {{ assistant.isPublished ? 'Publié' : 'Brouillon' }}
                  </span>
                </div>
              </div>
            </div>
            <p v-else class="text-gray-500 text-center py-4">Aucun assistant créé</p>
          </div>

          <!-- Recent Conversations -->
          <div class="bg-white rounded-xl shadow-sm p-6">
            <h3 class="text-xl font-semibold text-gray-900 mb-4">
              Conversations récentes
            </h3>
            <div v-if="details.conversations.length > 0" class="space-y-2">
              <div
                v-for="conv in details.conversations"
                :key="conv._id"
                class="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
              >
                <div>
                  <p class="font-medium text-gray-900">{{ conv.assistant?.name }}</p>
                  <p class="text-sm text-gray-600">{{ conv.messages.length }} messages</p>
                </div>
                <div class="text-right">
                  <p class="text-xs text-gray-500">{{ formatDate(conv.createdAt) }}</p>
                  <span
                    :class="conv.status === 'active' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'"
                    class="inline-block mt-1 px-2 py-0.5 text-xs rounded-full"
                  >
                    {{ conv.status }}
                  </span>
                </div>
              </div>
            </div>
            <p v-else class="text-gray-500 text-center py-4">Aucune conversation</p>
          </div>
        </div>

        <!-- Right Column - Subscription -->
        <div>
          <div class="bg-white rounded-xl shadow-sm p-6 sticky top-6">
            <h3 class="text-xl font-semibold text-gray-900 mb-4">Abonnement</h3>
            
            <div v-if="details.subscription" class="space-y-4">
              <!-- Current Plan Display -->
              <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p class="text-xs text-blue-600 font-semibold uppercase mb-1">Plan actuel</p>
                <p class="text-lg font-bold text-blue-900">{{ getPlanLabel(details.subscription.plan) }}</p>
                <span
                  :class="details.subscription.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
                  class="inline-block mt-2 px-2 py-1 text-xs font-semibold rounded-full"
                >
                  {{ getStatusLabel(details.subscription.status) }}
                </span>
              </div>

              <!-- Assigned Plans Selector -->
              <div class="pt-2 border-t">
                <h4 class="text-sm font-semibold text-gray-700 uppercase mb-3">Changer de plan</h4>
                
                <div v-if="loadingPlans" class="text-center py-4">
                  <div class="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                  <p class="text-xs text-gray-500 mt-2">Chargement des plans...</p>
                </div>
                
                <div v-else-if="availablePlans.length > 0">
                  <label class="block text-xs text-gray-600 mb-2">Plans enregistrés</label>
                  <select
                    v-model="selectedPlanId"
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    @change="updatePlanFromList"
                  >
                    <option value="">-- Sélectionner un plan --</option>
                    <option v-for="plan in availablePlans" :key="plan._id" :value="plan._id">
                      {{ plan.name }} - {{ plan.price }} {{ plan.currency }}/{{ plan.interval === 'month' ? 'mois' : 'an' }}
                    </option>
                  </select>
                  <p class="text-xs text-gray-500 mt-2">
                    Les limites et fonctionnalités du plan seront appliquées automatiquement
                  </p>
                </div>
                
                <div v-else class="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                  <p class="text-xs text-yellow-800">
                    Aucun plan disponible. 
                    <router-link to="/admin/plans" class="font-semibold underline hover:text-yellow-900">
                      Créez un plan d'abonnement
                    </router-link>
                  </p>
                </div>

                <!-- Manual Plan Selector (Fallback) -->
                <div class="mt-4">
                  <label class="block text-xs text-gray-600 mb-2">Ou choisir un plan par défaut</label>
                  <select
                    v-model="selectedPlan"
                    @change="updatePlan"
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  >
                    <option value="free">Gratuit</option>
                    <option value="basic">Basic</option>
                    <option value="pro">Pro</option>
                  </select>
                </div>
              </div>

              <!-- Usage -->
              <div class="space-y-3 pt-4 border-t">
                <h4 class="text-sm font-semibold text-gray-700 uppercase">Utilisation</h4>
                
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
              <div class="space-y-2 pt-4 border-t">
                <h4 class="text-sm font-semibold text-gray-700 uppercase">Fonctionnalités</h4>
                <div class="space-y-1 text-sm">
                  <div class="flex items-center gap-2">
                    <span :class="details.subscription.features.fileUpload ? 'text-green-500' : 'text-gray-400'">
                      {{ details.subscription.features.fileUpload ? '✓' : '✗' }}
                    </span>
                    <span>Upload de fichiers</span>
                  </div>
                  <div class="flex items-center gap-2">
                    <span :class="details.subscription.features.customBranding ? 'text-green-500' : 'text-gray-400'">
                      {{ details.subscription.features.customBranding ? '✓' : '✗' }}
                    </span>
                    <span>Branding personnalisé</span>
                  </div>
                  <div class="flex items-center gap-2">
                    <span :class="details.subscription.features.analyticsAccess ? 'text-green-500' : 'text-gray-400'">
                      {{ details.subscription.features.analyticsAccess ? '✓' : '✗' }}
                    </span>
                    <span>Accès analytiques</span>
                  </div>
                  <div class="flex items-center gap-2">
                    <span :class="details.subscription.features.prioritySupport ? 'text-green-500' : 'text-gray-400'">
                      {{ details.subscription.features.prioritySupport ? '✓' : '✗' }}
                    </span>
                    <span>Support prioritaire</span>
                  </div>
                </div>
              </div>

            </div>
            <p v-else class="text-gray-500">Aucun abonnement</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { adminApi, type UserDetails, type SubscriptionPlanModel } from '@/api/admin.api';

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


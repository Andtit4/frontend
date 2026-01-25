<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-7xl mx-auto px-4">
      <!-- Header -->
      <div class="mb-8">
        <button
          @click="$router.push('/admin')"
          class="text-blue-600 hover:text-blue-700 flex items-center gap-2 mb-4"
        >
          ← Retour à l'administration
        </button>
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-3xl font-bold text-gray-900">Plans d'abonnement</h1>
            <p class="text-gray-600 mt-2">Gérez les plans et leurs fonctionnalités</p>
          </div>
          <button
            @click="openCreateModal"
            class="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg transition flex items-center gap-2"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
            </svg>
            Créer un plan
          </button>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="flex justify-center items-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        {{ error }}
      </div>

      <!-- Plans Grid -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="plan in plans"
          :key="plan._id"
          class="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition"
        >
          <div class="flex items-start justify-between mb-4">
            <div>
              <h3 class="text-xl font-bold text-gray-900">{{ plan.name }}</h3>
              <p class="text-sm text-gray-600">{{ plan.slug }}</p>
            </div>
            <span
              :class="plan.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'"
              class="px-2 py-1 text-xs font-semibold rounded-full"
            >
              {{ plan.isActive ? 'Actif' : 'Inactif' }}
            </span>
          </div>

          <div class="mb-4">
            <div class="text-3xl font-bold text-gray-900">
              {{ plan.price }} {{ plan.currency }}
              <span class="text-lg font-normal text-gray-600">/{{ plan.interval === 'month' ? 'mois' : 'an' }}</span>
            </div>
            <p class="text-sm text-gray-600 mt-2">{{ plan.description }}</p>
          </div>

          <div class="space-y-2 mb-4">
            <div class="flex items-center gap-2 text-sm">
              <svg class="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
              </svg>
              <span>{{ plan.features.maxAssistants === -1 ? 'Assistants illimités' : `${plan.features.maxAssistants} assistant(s)` }}</span>
            </div>
            <div class="flex items-center gap-2 text-sm">
              <svg class="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
              </svg>
              <span>{{ plan.features.maxConversations === -1 ? 'Conversations illimitées' : `${plan.features.maxConversations} conversations` }}</span>
            </div>
            <div class="flex items-center gap-2 text-sm">
              <svg class="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
              </svg>
              <span>{{ plan.features.maxDocuments === -1 ? 'Documents illimités' : `${plan.features.maxDocuments} documents` }}</span>
            </div>
            <div v-if="plan.features.customBranding" class="flex items-center gap-2 text-sm">
              <svg class="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
              </svg>
              <span>Branding personnalisé</span>
            </div>
            <div v-if="plan.features.analyticsAccess" class="flex items-center gap-2 text-sm">
              <svg class="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
              </svg>
              <span>Accès analytiques</span>
            </div>
            <div v-if="plan.features.prioritySupport" class="flex items-center gap-2 text-sm">
              <svg class="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
              </svg>
              <span>Support prioritaire</span>
            </div>
          </div>

          <div class="flex gap-2 border-t pt-4">
            <button
              @click="openEditModal(plan)"
              class="flex-1 px-3 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition text-sm font-medium"
            >
              Modifier
            </button>
            <button
              @click="confirmDelete(plan)"
              class="flex-1 px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition text-sm font-medium"
            >
              Supprimer
            </button>
          </div>
        </div>
      </div>

      <!-- Modal Create/Edit -->
      <div
        v-if="showModal"
        class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        @click.self="closeModal"
      >
        <div class="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div class="p-6">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-2xl font-bold text-gray-900">
                {{ editingPlan ? 'Modifier le plan' : 'Créer un plan' }}
              </h2>
              <button
                @click="closeModal"
                class="text-gray-400 hover:text-gray-600"
              >
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            </div>

            <form @submit.prevent="handleSubmit" class="space-y-4">
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Nom du plan</label>
                  <input
                    v-model="form.name"
                    type="text"
                    required
                    class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Basic"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Slug</label>
                  <input
                    v-model="form.slug"
                    type="text"
                    required
                    class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="basic"
                  />
                </div>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  v-model="form.description"
                  rows="3"
                  required
                  class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Pour les petites entreprises..."
                ></textarea>
              </div>

              <div class="grid grid-cols-3 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Prix</label>
                  <input
                    v-model.number="form.price"
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Devise</label>
                  <select
                    v-model="form.currency"
                    required
                    class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="EUR">EUR (€)</option>
                    <option value="USD">USD ($)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="XOF">XOF (FCFA)</option>
                    <option value="XAF">XAF (FCFA)</option>
                    <option value="CAD">CAD ($)</option>
                    <option value="CHF">CHF (Fr)</option>
                  </select>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Intervalle</label>
                  <select
                    v-model="form.interval"
                    required
                    class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="month">Mensuel</option>
                    <option value="year">Annuel</option>
                  </select>
                </div>
              </div>

              <div class="border-t pt-4">
                <h3 class="text-lg font-semibold text-gray-900 mb-4">Limites</h3>
                <div class="grid grid-cols-3 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">Assistants</label>
                    <input
                      v-model.number="form.features.maxAssistants"
                      type="number"
                      required
                      class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="-1 pour illimité"
                    />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">Conversations</label>
                    <input
                      v-model.number="form.features.maxConversations"
                      type="number"
                      required
                      class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="-1 pour illimité"
                    />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">Documents</label>
                    <input
                      v-model.number="form.features.maxDocuments"
                      type="number"
                      required
                      class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="-1 pour illimité"
                    />
                  </div>
                </div>
              </div>

              <div class="border-t pt-4">
                <h3 class="text-lg font-semibold text-gray-900 mb-4">Fonctionnalités</h3>
                <div class="grid grid-cols-2 gap-3">
                  <label class="flex items-center gap-2 cursor-pointer">
                    <input
                      v-model="form.features.fileUpload"
                      type="checkbox"
                      class="w-4 h-4 text-blue-600 rounded"
                    />
                    <span class="text-sm">Upload de fichiers</span>
                  </label>
                  <label class="flex items-center gap-2 cursor-pointer">
                    <input
                      v-model="form.features.customBranding"
                      type="checkbox"
                      class="w-4 h-4 text-blue-600 rounded"
                    />
                    <span class="text-sm">Branding personnalisé</span>
                  </label>
                  <label class="flex items-center gap-2 cursor-pointer">
                    <input
                      v-model="form.features.analyticsAccess"
                      type="checkbox"
                      class="w-4 h-4 text-blue-600 rounded"
                    />
                    <span class="text-sm">Accès analytiques</span>
                  </label>
                  <label class="flex items-center gap-2 cursor-pointer">
                    <input
                      v-model="form.features.prioritySupport"
                      type="checkbox"
                      class="w-4 h-4 text-blue-600 rounded"
                    />
                    <span class="text-sm">Support prioritaire</span>
                  </label>
                </div>
              </div>

              <div class="border-t pt-4">
                <div class="grid grid-cols-2 gap-4">
                  <label class="flex items-center gap-2 cursor-pointer">
                    <input
                      v-model="form.isActive"
                      type="checkbox"
                      class="w-4 h-4 text-blue-600 rounded"
                    />
                    <span class="text-sm font-medium">Plan actif</span>
                  </label>
                  <label class="flex items-center gap-2 cursor-pointer">
                    <input
                      v-model="form.isDefault"
                      type="checkbox"
                      class="w-4 h-4 text-blue-600 rounded"
                    />
                    <span class="text-sm font-medium">Plan par défaut</span>
                  </label>
                </div>
              </div>

              <div class="flex gap-3 pt-4">
                <button
                  type="submit"
                  :disabled="submitting"
                  class="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 font-semibold"
                >
                  {{ submitting ? 'Enregistrement...' : (editingPlan ? 'Modifier' : 'Créer') }}
                </button>
                <button
                  type="button"
                  @click="closeModal"
                  class="px-4 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-semibold"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { adminApi, type SubscriptionPlanModel } from '@/api/admin.api';

// State
const loading = ref(true);
const error = ref<string | null>(null);
const plans = ref<SubscriptionPlanModel[]>([]);
const showModal = ref(false);
const editingPlan = ref<SubscriptionPlanModel | null>(null);
const submitting = ref(false);

const form = ref({
  name: '',
  slug: '',
  description: '',
  price: 0,
  currency: 'EUR',
  interval: 'month' as 'month' | 'year',
  features: {
    maxAssistants: 1,
    maxConversations: 100,
    maxDocuments: 5,
    fileUpload: true,
    customBranding: false,
    analyticsAccess: false,
    prioritySupport: false
  },
  isActive: true,
  isDefault: false,
  order: 0
});

// Methods
async function loadPlans() {
  loading.value = true;
  error.value = null;

  try {
    const response = await adminApi.getPlans();

    if (response.success && response.data) {
      plans.value = response.data.plans;
    } else {
      error.value = response.error || 'Erreur lors du chargement';
    }
  } catch (err: any) {
    error.value = err.message || 'Erreur lors du chargement';
  } finally {
    loading.value = false;
  }
}

function openCreateModal() {
  editingPlan.value = null;
  form.value = {
    name: '',
    slug: '',
    description: '',
    price: 0,
    currency: 'EUR',
    interval: 'month',
    features: {
      maxAssistants: 1,
      maxConversations: 100,
      maxDocuments: 5,
      fileUpload: true,
      customBranding: false,
      analyticsAccess: false,
      prioritySupport: false
    },
    isActive: true,
    isDefault: false,
    order: plans.value.length
  };
  showModal.value = true;
}

function openEditModal(plan: SubscriptionPlanModel) {
  editingPlan.value = plan;
  form.value = {
    name: plan.name,
    slug: plan.slug,
    description: plan.description,
    price: plan.price,
    currency: plan.currency,
    interval: plan.interval,
    features: { ...plan.features },
    isActive: plan.isActive,
    isDefault: plan.isDefault,
    order: plan.order
  };
  showModal.value = true;
}

function closeModal() {
  showModal.value = false;
  editingPlan.value = null;
}

async function handleSubmit() {
  submitting.value = true;

  try {
    let response;
    if (editingPlan.value) {
      response = await adminApi.updatePlan(editingPlan.value._id, form.value);
    } else {
      response = await adminApi.createPlan(form.value);
    }

    if (response.success) {
      await loadPlans();
      closeModal();
    }
  } catch (err: any) {
    alert('Erreur: ' + err.message);
  } finally {
    submitting.value = false;
  }
}

function confirmDelete(plan: SubscriptionPlanModel) {
  if (confirm(`Êtes-vous sûr de vouloir supprimer le plan "${plan.name}" ?`)) {
    deletePlan(plan._id);
  }
}

async function deletePlan(planId: string) {
  try {
    const response = await adminApi.deletePlan(planId);
    if (response.success) {
      await loadPlans();
    }
  } catch (err: any) {
    alert('Erreur: ' + err.message);
  }
}

// Lifecycle
onMounted(() => {
  loadPlans();
});
</script>









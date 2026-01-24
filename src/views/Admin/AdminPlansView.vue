<template>
  <ModernLayout
    page-title="Plans d'abonnement"
    page-subtitle="Gérez les plans et leurs fonctionnalités"
    show-back-button
  >
    <div class="space-y-8">
      <!-- Header Action -->
      <div class="flex justify-end">
        <button
          @click="openCreateModal"
          class="bg-gradient-to-r from-[#9c1ffb] to-purple-600 hover:from-[#8a1ae0] hover:to-purple-700 text-white font-bold px-6 py-3 rounded-xl transition shadow-lg shadow-purple-500/30 flex items-center gap-2"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
          </svg>
          Créer un plan
        </button>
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
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="plan in plans"
          :key="plan._id"
          class="group relative bg-gradient-to-br from-white to-gray-50 border-2 border-gray-100 rounded-2xl p-8 hover:shadow-2xl hover:border-[#9c1ffb] transition-all duration-300"
        >
          <div class="flex items-start justify-between mb-6">
            <div>
              <h3 class="text-2xl font-bold text-gray-900 mb-1">{{ plan.name }}</h3>
              <p class="text-sm text-gray-600 font-medium">{{ plan.slug }}</p>
            </div>
            <span
              :class="plan.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'"
              class="px-3 py-1.5 text-xs font-bold rounded-xl"
            >
              {{ plan.isActive ? 'Actif' : 'Inactif' }}
            </span>
          </div>

          <div class="mb-6">
            <div class="text-4xl font-bold text-gray-900 mb-2">
              {{ formatPrice(plan.price) }}
              <span class="text-xl font-normal text-gray-600">/{{ plan.interval === 'month' ? 'mois' : 'an' }}</span>
            </div>
            <p class="text-sm text-gray-600 font-medium">{{ plan.description }}</p>
          </div>

          <div class="space-y-3 mb-6">
            <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <svg class="w-5 h-5 text-[#9c1ffb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
              </svg>
              <span class="text-sm font-medium">{{ plan.features.maxAssistants === -1 ? 'Assistants illimités' : `${plan.features.maxAssistants} assistant(s)` }}</span>
            </div>
            <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <svg class="w-5 h-5 text-[#9c1ffb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
              </svg>
              <span class="text-sm font-medium">{{ plan.features.maxConversations === -1 ? 'Conversations illimitées' : `${plan.features.maxConversations} conversations` }}</span>
            </div>
            <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <svg class="w-5 h-5 text-[#9c1ffb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
              </svg>
              <span class="text-sm font-medium">{{ plan.features.maxDocuments === -1 ? 'Documents illimités' : `${plan.features.maxDocuments} documents` }}</span>
            </div>
            <div v-if="plan.features.customBranding" class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <svg class="w-5 h-5 text-[#9c1ffb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
              </svg>
              <span class="text-sm font-medium">Branding personnalisé</span>
            </div>
            <div v-if="plan.features.analyticsAccess" class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <svg class="w-5 h-5 text-[#9c1ffb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
              </svg>
              <span class="text-sm font-medium">Accès analytiques</span>
            </div>
            <div v-if="plan.features.prioritySupport" class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <svg class="w-5 h-5 text-[#9c1ffb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
              </svg>
              <span class="text-sm font-medium">Support prioritaire</span>
            </div>
          </div>

          <div class="flex gap-3 border-t border-gray-200 pt-6">
            <button
              @click="openEditModal(plan)"
              class="flex-1 px-4 py-3 bg-blue-50 text-blue-700 rounded-xl hover:bg-blue-100 transition font-bold"
            >
              Modifier
            </button>
            <button
              @click="confirmDelete(plan)"
              class="flex-1 px-4 py-3 bg-red-50 text-red-700 rounded-xl hover:bg-red-100 transition font-bold"
            >
              Supprimer
            </button>
          </div>
        </div>
      </div>

      <!-- Modal Create/Edit -->
      <div
        v-if="showModal"
        class="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        @click.self="closeModal"
      >
        <div class="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border-2 border-gray-100">
          <div class="p-8">
            <div class="flex items-center justify-between mb-8">
              <h2 class="text-3xl font-bold text-gray-900">
                {{ editingPlan ? 'Modifier le plan' : 'Créer un plan' }}
              </h2>
              <button
                @click="closeModal"
                class="w-10 h-10 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-900 transition flex items-center justify-center"
              >
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            </div>

            <form @submit.prevent="handleSubmit" class="space-y-6">
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-bold text-gray-900 mb-2">Nom du plan</label>
                  <input
                    v-model="form.name"
                    type="text"
                    required
                    class="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white"
                    placeholder="Basic"
                  />
                </div>
                <div>
                  <label class="block text-sm font-bold text-gray-900 mb-2">Slug</label>
                  <input
                    v-model="form.slug"
                    type="text"
                    required
                    class="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white"
                    placeholder="basic"
                  />
                </div>
              </div>

              <div>
                <label class="block text-sm font-bold text-gray-900 mb-2">Description</label>
                <textarea
                  v-model="form.description"
                  rows="3"
                  required
                  class="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white"
                  placeholder="Pour les petites entreprises..."
                ></textarea>
              </div>

              <div class="grid grid-cols-3 gap-4">
                <div>
                  <label class="block text-sm font-bold text-gray-900 mb-2">Prix</label>
                  <input
                    v-model.number="form.price"
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    class="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white"
                  />
                </div>
                <div>
                  <label class="block text-sm font-bold text-gray-900 mb-2">Devise</label>
                  <select
                    v-model="form.currency"
                    required
                    class="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white"
                  >
                    <option value="FCFA">F CFA</option>
                  </select>
                </div>
                <div>
                  <label class="block text-sm font-bold text-gray-900 mb-2">Intervalle</label>
                  <select
                    v-model="form.interval"
                    required
                    class="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white"
                  >
                    <option value="month">Mensuel</option>
                    <option value="year">Annuel</option>
                  </select>
                </div>
              </div>

              <div class="border-t border-gray-200 pt-6">
                <h3 class="text-xl font-bold text-gray-900 mb-4">Limites</h3>
                <div class="grid grid-cols-3 gap-4">
                  <div>
                    <label class="block text-sm font-bold text-gray-900 mb-2">Assistants</label>
                    <input
                      v-model.number="form.features.maxAssistants"
                      type="number"
                      required
                      class="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white"
                      placeholder="-1 pour illimité"
                    />
                  </div>
                  <div>
                    <label class="block text-sm font-bold text-gray-900 mb-2">Conversations</label>
                    <input
                      v-model.number="form.features.maxConversations"
                      type="number"
                      required
                      class="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white"
                      placeholder="-1 pour illimité"
                    />
                  </div>
                  <div>
                    <label class="block text-sm font-bold text-gray-900 mb-2">Documents</label>
                    <input
                      v-model.number="form.features.maxDocuments"
                      type="number"
                      required
                      class="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white"
                      placeholder="-1 pour illimité"
                    />
                  </div>
                </div>
              </div>

              <div class="border-t border-gray-200 pt-6">
                <h3 class="text-xl font-bold text-gray-900 mb-4">Fonctionnalités</h3>
                <div class="grid grid-cols-2 gap-3">
                  <label class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition">
                    <input
                      v-model="form.features.fileUpload"
                      type="checkbox"
                      class="w-5 h-5 text-[#9c1ffb] rounded focus:ring-[#9c1ffb]"
                    />
                    <span class="text-sm font-medium">Upload de fichiers</span>
                  </label>
                  <label class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition">
                    <input
                      v-model="form.features.customBranding"
                      type="checkbox"
                      class="w-5 h-5 text-[#9c1ffb] rounded focus:ring-[#9c1ffb]"
                    />
                    <span class="text-sm font-medium">Branding personnalisé</span>
                  </label>
                  <label class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition">
                    <input
                      v-model="form.features.analyticsAccess"
                      type="checkbox"
                      class="w-5 h-5 text-[#9c1ffb] rounded focus:ring-[#9c1ffb]"
                    />
                    <span class="text-sm font-medium">Accès analytiques</span>
                  </label>
                  <label class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition">
                    <input
                      v-model="form.features.prioritySupport"
                      type="checkbox"
                      class="w-5 h-5 text-[#9c1ffb] rounded focus:ring-[#9c1ffb]"
                    />
                    <span class="text-sm font-medium">Support prioritaire</span>
                  </label>
                </div>
              </div>

              <div class="border-t border-gray-200 pt-6">
                <div class="grid grid-cols-2 gap-4">
                  <label class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition">
                    <input
                      v-model="form.isActive"
                      type="checkbox"
                      class="w-5 h-5 text-[#9c1ffb] rounded focus:ring-[#9c1ffb]"
                    />
                    <span class="text-sm font-bold">Plan actif</span>
                  </label>
                  <label class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition">
                    <input
                      v-model="form.isDefault"
                      type="checkbox"
                      class="w-5 h-5 text-[#9c1ffb] rounded focus:ring-[#9c1ffb]"
                    />
                    <span class="text-sm font-bold">Plan par défaut</span>
                  </label>
                </div>
              </div>

              <div class="flex gap-3 pt-6 border-t border-gray-200">
                <button
                  type="submit"
                  :disabled="submitting"
                  class="flex-1 px-6 py-4 bg-gradient-to-r from-[#9c1ffb] to-purple-600 hover:from-[#8a1ae0] hover:to-purple-700 text-white rounded-xl transition disabled:opacity-50 font-bold shadow-lg shadow-purple-500/30"
                >
                  {{ submitting ? 'Enregistrement...' : (editingPlan ? 'Modifier' : 'Créer') }}
                </button>
                <button
                  type="button"
                  @click="closeModal"
                  class="px-6 py-4 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition font-bold"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </ModernLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { adminApi, type SubscriptionPlanModel } from '@/api/admin.api';
import ModernLayout from '@/components/layout/ModernLayout.vue';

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
  currency: 'FCFA',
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
    currency: 'FCFA',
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

function formatPrice(amount: number): string {
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount) + ' F CFA';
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









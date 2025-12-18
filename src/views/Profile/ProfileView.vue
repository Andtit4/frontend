<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-6xl mx-auto px-4">
      <!-- Header -->
      <div class="mb-8">
        <button
          @click="$router.push('/dashboard')"
          class="text-blue-600 hover:text-blue-700 flex items-center gap-2 mb-4"
        >
          ← Retour au tableau de bord
        </button>
        <h1 class="text-3xl font-bold text-gray-900">Mon profil</h1>
        <p class="text-gray-600 mt-2">Gérez vos informations personnelles et votre abonnement</p>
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
      <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Left Column: Profile Info -->
        <div class="lg:col-span-2 space-y-6">
          <!-- Profile Card -->
          <div class="bg-white rounded-xl shadow-sm p-6">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-xl font-semibold text-gray-900">Informations personnelles</h2>
              <button
                v-if="!editingProfile"
                @click="editingProfile = true"
                class="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                Modifier
              </button>
            </div>

            <form v-if="editingProfile" @submit.prevent="handleUpdateProfile" class="space-y-4">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Prénom</label>
                  <input
                    v-model="profileForm.firstName"
                    type="text"
                    required
                    class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Nom</label>
                  <input
                    v-model="profileForm.lastName"
                    type="text"
                    required
                    class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input
                  v-model="profileForm.email"
                  type="email"
                  required
                  class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div class="flex gap-3">
                <button
                  type="submit"
                  :disabled="updating"
                  class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                >
                  {{ updating ? 'Enregistrement...' : 'Enregistrer' }}
                </button>
                <button
                  type="button"
                  @click="cancelEditProfile"
                  class="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                >
                  Annuler
                </button>
              </div>
              <div v-if="profileSuccess" class="text-green-600 text-sm">
                Profil mis à jour avec succès !
              </div>
            </form>

            <div v-else class="space-y-4">
              <div class="flex items-center gap-4">
                <div class="w-16 h-16 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-2xl font-bold">
                  {{ userInitials }}
                </div>
                <div class="flex-1">
                  <h3 class="text-lg font-semibold text-gray-900">
                    {{ user?.firstName }} {{ user?.lastName }}
                  </h3>
                  <div class="flex items-center gap-2">
                    <p class="text-gray-600">{{ user?.email }}</p>
                    <span
                      v-if="user?.emailVerified"
                      class="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800"
                    >
                      <svg class="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                      </svg>
                      Vérifié
                    </span>
                    <span
                      v-else
                      class="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800"
                    >
                      Non vérifié
                    </span>
                  </div>
                  <button
                    v-if="!user?.emailVerified"
                    @click="resendVerificationEmail"
                    :disabled="resendingEmail"
                    class="mt-2 text-sm text-blue-600 hover:text-blue-700 font-medium disabled:opacity-50"
                  >
                    {{ resendingEmail ? 'Envoi en cours...' : 'Renvoyer l\'email de vérification' }}
                  </button>
                </div>
              </div>
              <div class="border-t pt-4 grid grid-cols-2 gap-4">
                <div>
                  <p class="text-sm text-gray-500">Rôle</p>
                  <p class="font-medium text-gray-900">{{ user?.role }}</p>
                </div>
                <div>
                  <p class="text-sm text-gray-500">Société</p>
                  <p class="font-medium text-gray-900">{{ user?.company.name }}</p>
                </div>
                <div>
                  <p class="text-sm text-gray-500">Compte créé le</p>
                  <p class="font-medium text-gray-900">{{ formatDate(user?.createdAt) }}</p>
                </div>
                <div>
                  <p class="text-sm text-gray-500">Statut</p>
                  <span 
                    :class="user?.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
                    class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                  >
                    {{ user?.isActive ? 'Actif' : 'Inactif' }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Change Password Card -->
          <div class="bg-white rounded-xl shadow-sm p-6">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-xl font-semibold text-gray-900">Sécurité</h2>
            </div>

            <form @submit.prevent="handleChangePassword" class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Mot de passe actuel</label>
                <input
                  v-model="passwordForm.currentPassword"
                  type="password"
                  required
                  class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Nouveau mot de passe</label>
                <input
                  v-model="passwordForm.newPassword"
                  type="password"
                  required
                  minlength="8"
                  class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p class="text-xs text-gray-500 mt-1">Au moins 8 caractères</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Confirmer le nouveau mot de passe</label>
                <input
                  v-model="passwordForm.confirmPassword"
                  type="password"
                  required
                  minlength="8"
                  class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <button
                type="submit"
                :disabled="changingPassword"
                class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
              >
                {{ changingPassword ? 'Modification...' : 'Changer le mot de passe' }}
              </button>
              <div v-if="passwordSuccess" class="text-green-600 text-sm">
                Mot de passe modifié avec succès !
              </div>
              <div v-if="passwordError" class="text-red-600 text-sm">
                {{ passwordError }}
              </div>
            </form>
          </div>
        </div>

        <!-- Right Column: Subscription Info -->
        <div class="space-y-6">
          <!-- Subscription Card -->
          <div class="bg-white rounded-xl shadow-sm p-6">
            <h2 class="text-xl font-semibold text-gray-900 mb-6">Abonnement</h2>

            <div v-if="subscription" class="space-y-6">
              <!-- Plan Badge -->
              <div class="text-center">
                <div 
                  :class="getPlanColorClass(subscription.plan)"
                  class="inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold mb-2"
                >
                  {{ getPlanName(subscription.plan) }}
                </div>
                <p class="text-sm text-gray-600">
                  Statut: 
                  <span :class="subscription.status === 'active' ? 'text-green-600' : 'text-red-600'" class="font-medium">
                    {{ getStatusLabel(subscription.status) }}
                  </span>
                </p>
              </div>

              <!-- Usage Stats -->
              <div class="space-y-3">
                <h3 class="text-sm font-semibold text-gray-700 uppercase">Utilisation</h3>
                
                <div>
                  <div class="flex justify-between text-sm mb-1">
                    <span class="text-gray-600">Assistants</span>
                    <span class="font-medium text-gray-900">
                      {{ subscription.usage.assistants }} / {{ subscription.features.maxAssistants === -1 ? '∞' : subscription.features.maxAssistants }}
                    </span>
                  </div>
                  <div class="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      :style="{ width: getUsagePercentage(subscription.usage.assistants, subscription.features.maxAssistants) + '%' }"
                      :class="getUsageColorClass(subscription.usage.assistants, subscription.features.maxAssistants)"
                      class="h-2 rounded-full transition-all"
                    ></div>
                  </div>
                </div>

                <div>
                  <div class="flex justify-between text-sm mb-1">
                    <span class="text-gray-600">Conversations</span>
                    <span class="font-medium text-gray-900">
                      {{ subscription.usage.conversations }} / {{ subscription.features.maxConversations === -1 ? '∞' : subscription.features.maxConversations }}
                    </span>
                  </div>
                  <div class="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      :style="{ width: getUsagePercentage(subscription.usage.conversations, subscription.features.maxConversations) + '%' }"
                      :class="getUsageColorClass(subscription.usage.conversations, subscription.features.maxConversations)"
                      class="h-2 rounded-full transition-all"
                    ></div>
                  </div>
                </div>

                <div>
                  <div class="flex justify-between text-sm mb-1">
                    <span class="text-gray-600">Documents</span>
                    <span class="font-medium text-gray-900">
                      {{ subscription.usage.documents }} / {{ subscription.features.maxDocuments === -1 ? '∞' : subscription.features.maxDocuments }}
                    </span>
                  </div>
                  <div class="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      :style="{ width: getUsagePercentage(subscription.usage.documents, subscription.features.maxDocuments) + '%' }"
                      :class="getUsageColorClass(subscription.usage.documents, subscription.features.maxDocuments)"
                      class="h-2 rounded-full transition-all"
                    ></div>
                  </div>
                </div>
              </div>

              <!-- Features -->
              <div class="space-y-3">
                <h3 class="text-sm font-semibold text-gray-700 uppercase">Fonctionnalités</h3>
                <div class="space-y-2">
                  <div class="flex items-center gap-2 text-sm">
                    <span :class="subscription.features.fileUpload ? 'text-green-500' : 'text-gray-400'">
                      {{ subscription.features.fileUpload ? '✓' : '✗' }}
                    </span>
                    <span class="text-gray-700">Upload de fichiers</span>
                  </div>
                  <div class="flex items-center gap-2 text-sm">
                    <span :class="subscription.features.customBranding ? 'text-green-500' : 'text-gray-400'">
                      {{ subscription.features.customBranding ? '✓' : '✗' }}
                    </span>
                    <span class="text-gray-700">Branding personnalisé</span>
                  </div>
                  <div class="flex items-center gap-2 text-sm">
                    <span :class="subscription.features.analyticsAccess ? 'text-green-500' : 'text-gray-400'">
                      {{ subscription.features.analyticsAccess ? '✓' : '✗' }}
                    </span>
                    <span class="text-gray-700">Accès analytiques</span>
                  </div>
                  <div class="flex items-center gap-2 text-sm">
                    <span :class="subscription.features.prioritySupport ? 'text-green-500' : 'text-gray-400'">
                      {{ subscription.features.prioritySupport ? '✓' : '✗' }}
                    </span>
                    <span class="text-gray-700">Support prioritaire</span>
                  </div>
                </div>
              </div>

              <!-- Billing Info -->
              <div class="border-t pt-4 space-y-2 text-sm">
                <div class="flex justify-between">
                  <span class="text-gray-600">Période en cours</span>
                  <span class="font-medium text-gray-900">
                    {{ formatDate(subscription.currentPeriodStart) }}
                  </span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">Prochaine facturation</span>
                  <span class="font-medium text-gray-900">
                    {{ formatDate(subscription.currentPeriodEnd) }}
                  </span>
                </div>
              </div>

              <!-- Upgrade Button -->
              <button
                v-if="subscription.plan === 'free'"
                class="w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition font-semibold"
              >
                Passer à un plan supérieur
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { userApi, type Subscription, apiClient } from '@/api';
import type { User } from '@/api';

// State
const loading = ref(true);
const error = ref<string | null>(null);
const user = ref<User | null>(null);
const subscription = ref<Subscription | null>(null);

const editingProfile = ref(false);
const profileForm = ref({
  firstName: '',
  lastName: '',
  email: ''
});
const updating = ref(false);
const profileSuccess = ref(false);

const passwordForm = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
});
const changingPassword = ref(false);
const passwordSuccess = ref(false);
const passwordError = ref<string | null>(null);
const resendingEmail = ref(false);

// Computed
const userInitials = computed(() => {
  if (!user.value) return '';
  return `${user.value.firstName.charAt(0)}${user.value.lastName.charAt(0)}`.toUpperCase();
});

// Methods
async function loadData() {
  loading.value = true;
  error.value = null;

  try {
    const [profileResponse, subscriptionResponse] = await Promise.all([
      userApi.getProfile(),
      userApi.getSubscription()
    ]);

    if (profileResponse.success && profileResponse.data) {
      user.value = profileResponse.data.user;
      profileForm.value = {
        firstName: user.value.firstName,
        lastName: user.value.lastName,
        email: user.value.email
      };
    }

    if (subscriptionResponse.success && subscriptionResponse.data) {
      subscription.value = subscriptionResponse.data.subscription;
    }
  } catch (err) {
    error.value = 'Erreur lors du chargement des données';
    console.error('Error loading profile:', err);
  } finally {
    loading.value = false;
  }
}

async function handleUpdateProfile() {
  updating.value = true;
  profileSuccess.value = false;

  try {
    const response = await userApi.updateProfile(profileForm.value);
    
    if (response.success && response.data) {
      user.value = response.data.user;
      editingProfile.value = false;
      profileSuccess.value = true;

      setTimeout(() => {
        profileSuccess.value = false;
      }, 3000);
    }
  } catch (err) {
    console.error('Error updating profile:', err);
  } finally {
    updating.value = false;
  }
}

function cancelEditProfile() {
  editingProfile.value = false;
  if (user.value) {
    profileForm.value = {
      firstName: user.value.firstName,
      lastName: user.value.lastName,
      email: user.value.email
    };
  }
}

async function handleChangePassword() {
  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    passwordError.value = 'Les mots de passe ne correspondent pas';
    return;
  }

  changingPassword.value = true;
  passwordSuccess.value = false;
  passwordError.value = null;

  try {
    const response = await userApi.changePassword({
      currentPassword: passwordForm.value.currentPassword,
      newPassword: passwordForm.value.newPassword
    });

    if (response.success) {
      passwordSuccess.value = true;
      passwordForm.value = {
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      };

      setTimeout(() => {
        passwordSuccess.value = false;
      }, 3000);
    }
  } catch (err: any) {
    passwordError.value = err.message || 'Erreur lors du changement de mot de passe';
  } finally {
    changingPassword.value = false;
  }
}

function formatDate(date: string | undefined): string {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

function getPlanName(plan: string): string {
  const names: Record<string, string> = {
    free: 'Gratuit',
    basic: 'Basic',
    pro: 'Pro'
  };
  return names[plan] || plan;
}

function getPlanColorClass(plan: string): string {
  const colors: Record<string, string> = {
    free: 'bg-gray-100 text-gray-800',
    basic: 'bg-blue-100 text-blue-800',
    pro: 'bg-purple-100 text-purple-800'
  };
  return colors[plan] || 'bg-gray-100 text-gray-800';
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

async function resendVerificationEmail() {
  resendingEmail.value = true;
  try {
    const response = await apiClient.post('/auth/resend-verification');
    if (response.success) {
      alert('Un email de vérification a été envoyé à votre adresse email. Veuillez vérifier votre boîte de réception.');
    } else {
      alert('Erreur: ' + (response.error || 'Impossible d\'envoyer l\'email'));
    }
  } catch (err: any) {
    alert('Erreur: ' + err.message);
  } finally {
    resendingEmail.value = false;
  }
}

function getUsagePercentage(used: number, max: number): number {
  if (max === -1) return 0;
  return Math.min((used / max) * 100, 100);
}

function getUsageColorClass(used: number, max: number): string {
  const percentage = getUsagePercentage(used, max);
  if (percentage >= 90) return 'bg-red-500';
  if (percentage >= 70) return 'bg-yellow-500';
  return 'bg-green-500';
}

// Lifecycle
onMounted(() => {
  loadData();
});
</script>


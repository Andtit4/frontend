<template>
  <ModernLayout
    page-title="Mon Profil"
    page-subtitle="Gérez vos informations personnelles et votre abonnement"
  >
    <!-- Loading State -->
    <div v-if="loading" class="flex justify-center items-center py-20">
      <div class="inline-block animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-[#9c1ffb]"></div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="bg-red-50 border-2 border-red-200 text-red-700 px-6 py-4 rounded-2xl">
      {{ error }}
    </div>

    <!-- Content -->
    <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <!-- Left Column: Profile Info -->
      <div class="lg:col-span-2 space-y-6">
        <!-- Profile Card -->
        <div class="bg-white rounded-2xl shadow-lg p-8">
          <div class="flex items-center justify-between mb-8">
            <h2 class="text-2xl font-bold text-gray-900">Informations personnelles</h2>
            <button
              v-if="!editingProfile"
              @click="editingProfile = true"
              class="px-5 py-2.5 bg-[#9c1ffb] hover:bg-purple-700 text-white rounded-xl transition font-medium shadow-md shadow-purple-500/30"
            >
              Modifier
            </button>
          </div>

          <form v-if="editingProfile" @submit.prevent="handleUpdateProfile" class="space-y-6">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">Prénom</label>
                <input
                  v-model="profileForm.firstName"
                  type="text"
                  required
                  class="w-full px-5 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition"
                />
              </div>
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">Nom</label>
                <input
                  v-model="profileForm.lastName"
                  type="text"
                  required
                  class="w-full px-5 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition"
                />
              </div>
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-2">Email</label>
              <input
                v-model="profileForm.email"
                type="email"
                required
                class="w-full px-5 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition"
              />
            </div>
            <div class="flex gap-3">
              <button
                type="submit"
                :disabled="updating"
                class="px-6 py-3 bg-[#9c1ffb] text-white rounded-xl hover:bg-purple-700 transition disabled:opacity-50 font-semibold shadow-md shadow-purple-500/30"
              >
                {{ updating ? 'Enregistrement...' : 'Enregistrer' }}
              </button>
              <button
                type="button"
                @click="cancelEditProfile"
                class="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition font-semibold"
              >
                Annuler
              </button>
            </div>
            <div v-if="profileSuccess" class="flex items-center gap-2 text-green-600 bg-green-50 px-4 py-3 rounded-xl">
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
              </svg>
              Profil mis à jour avec succès !
            </div>
          </form>

          <div v-else class="space-y-6">
            <div class="flex items-center gap-6">
              <div class="w-24 h-24 rounded-2xl bg-gradient-to-br from-[#9c1ffb] to-purple-600 text-white flex items-center justify-center text-3xl font-bold shadow-lg">
                {{ userInitials }}
              </div>
              <div class="flex-1">
                <h3 class="text-2xl font-bold text-gray-900 mb-2">
                  {{ user?.firstName }} {{ user?.lastName }}
                </h3>
                <div class="flex items-center gap-3 flex-wrap">
                  <p class="text-gray-600">{{ user?.email }}</p>
                  <span
                    v-if="user?.emailVerified"
                    class="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800"
                  >
                    <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                    </svg>
                    Vérifié
                  </span>
                  <span
                    v-else
                    class="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-yellow-100 text-yellow-800"
                  >
                    <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
                    </svg>
                    Non vérifié
                  </span>
                </div>
                <button
                  v-if="!user?.emailVerified"
                  @click="resendVerificationEmail"
                  :disabled="resendingEmail"
                  class="mt-3 text-sm text-[#9c1ffb] hover:text-purple-700 font-semibold disabled:opacity-50"
                >
                  {{ resendingEmail ? 'Envoi en cours...' : 'Renvoyer l\'email de vérification' }}
                </button>
              </div>
            </div>
            <div class="border-t-2 border-gray-100 pt-6 grid grid-cols-2 gap-6">
              <div>
                <p class="text-sm text-gray-500 font-medium mb-1">Rôle</p>
                <p class="font-bold text-gray-900 text-lg">{{ user?.role }}</p>
              </div>
              <div>
                <p class="text-sm text-gray-500 font-medium mb-1">Société</p>
                <p class="font-bold text-gray-900 text-lg">{{ user?.company.name }}</p>
              </div>
              <div>
                <p class="text-sm text-gray-500 font-medium mb-1">Compte créé le</p>
                <p class="font-bold text-gray-900 text-lg">{{ formatDate(user?.createdAt) }}</p>
              </div>
              <div>
                <p class="text-sm text-gray-500 font-medium mb-1">Statut</p>
                <span 
                  :class="user?.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
                  class="inline-flex items-center px-4 py-2 rounded-xl text-sm font-bold"
                >
                  {{ user?.isActive ? 'Actif' : 'Inactif' }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Change Password Card -->
        <div class="bg-white rounded-2xl shadow-lg p-8">
          <div class="flex items-center gap-3 mb-8">
            <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-pink-600 flex items-center justify-center">
              <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
              </svg>
            </div>
            <h2 class="text-2xl font-bold text-gray-900">Sécurité</h2>
          </div>

          <form @submit.prevent="handleChangePassword" class="space-y-6">
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-2">Mot de passe actuel</label>
              <input
                v-model="passwordForm.currentPassword"
                type="password"
                required
                class="w-full px-5 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition"
              />
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-2">Nouveau mot de passe</label>
              <input
                v-model="passwordForm.newPassword"
                type="password"
                required
                minlength="8"
                class="w-full px-5 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition"
              />
              <p class="text-xs text-gray-500 mt-2">Au moins 8 caractères</p>
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-2">Confirmer le nouveau mot de passe</label>
              <input
                v-model="passwordForm.confirmPassword"
                type="password"
                required
                minlength="8"
                class="w-full px-5 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition"
              />
            </div>
            <button
              type="submit"
              :disabled="changingPassword"
              class="px-6 py-3 bg-[#9c1ffb] text-white rounded-xl hover:bg-purple-700 transition disabled:opacity-50 font-semibold shadow-md shadow-purple-500/30"
            >
              {{ changingPassword ? 'Modification...' : 'Changer le mot de passe' }}
            </button>
            <div v-if="passwordSuccess" class="flex items-center gap-2 text-green-600 bg-green-50 px-4 py-3 rounded-xl">
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
              </svg>
              Mot de passe modifié avec succès !
            </div>
            <div v-if="passwordError" class="flex items-center gap-2 text-red-600 bg-red-50 px-4 py-3 rounded-xl">
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
              </svg>
              {{ passwordError }}
            </div>
          </form>
        </div>
      </div>

      <!-- Right Column: Subscription Info -->
      <div class="space-y-6">
        <!-- Subscription Card -->
        <div class="bg-gradient-to-br from-[#9c1ffb] to-purple-700 rounded-2xl shadow-xl p-8 text-white">
          <h2 class="text-2xl font-bold mb-8">Abonnement</h2>

          <div v-if="subscription" class="space-y-8">
            <!-- Plan Badge -->
            <div class="text-center">
              <div class="inline-flex items-center px-6 py-3 rounded-2xl text-lg font-bold mb-3 bg-white/20 backdrop-blur-sm">
                {{ getPlanName(subscription.plan) }}
              </div>
              <p class="text-white/90">
                Statut: 
                <span class="font-bold">
                  {{ getStatusLabel(subscription.status) }}
                </span>
              </p>
            </div>

            <!-- Usage Stats -->
            <div class="space-y-5">
              <h3 class="text-sm font-bold uppercase tracking-wider text-white/80">Utilisation</h3>
              
              <div>
                <div class="flex justify-between text-sm mb-2">
                  <span>Assistants</span>
                  <span class="font-bold">
                    {{ subscription.usage.assistants }} / {{ subscription.features.maxAssistants === -1 ? '∞' : subscription.features.maxAssistants }}
                  </span>
                </div>
                <div class="w-full bg-white/20 rounded-full h-3 overflow-hidden">
                  <div 
                    :style="{ width: getUsagePercentage(subscription.usage.assistants, subscription.features.maxAssistants) + '%' }"
                    class="h-3 rounded-full bg-gradient-to-r from-green-400 to-emerald-500 transition-all"
                  ></div>
                </div>
              </div>

              <div>
                <div class="flex justify-between text-sm mb-2">
                  <span>Conversations</span>
                  <span class="font-bold">
                    {{ subscription.usage.conversations }} / {{ subscription.features.maxConversations === -1 ? '∞' : subscription.features.maxConversations }}
                  </span>
                </div>
                <div class="w-full bg-white/20 rounded-full h-3 overflow-hidden">
                  <div 
                    :style="{ width: getUsagePercentage(subscription.usage.conversations, subscription.features.maxConversations) + '%' }"
                    class="h-3 rounded-full bg-gradient-to-r from-blue-400 to-cyan-500 transition-all"
                  ></div>
                </div>
              </div>

              <div>
                <div class="flex justify-between text-sm mb-2">
                  <span>Documents</span>
                  <span class="font-bold">
                    {{ subscription.usage.documents }} / {{ subscription.features.maxDocuments === -1 ? '∞' : subscription.features.maxDocuments }}
                  </span>
                </div>
                <div class="w-full bg-white/20 rounded-full h-3 overflow-hidden">
                  <div 
                    :style="{ width: getUsagePercentage(subscription.usage.documents, subscription.features.maxDocuments) + '%' }"
                    class="h-3 rounded-full bg-gradient-to-r from-orange-400 to-amber-500 transition-all"
                  ></div>
                </div>
              </div>
            </div>

            <!-- Features -->
            <div class="space-y-4">
              <h3 class="text-sm font-bold uppercase tracking-wider text-white/80">Fonctionnalités</h3>
              <div class="space-y-3">
                <div class="flex items-center gap-3 text-sm">
                  <span :class="subscription.features.fileUpload ? 'text-green-400' : 'text-white/40'">
                    {{ subscription.features.fileUpload ? '✓' : '✗' }}
                  </span>
                  <span>Upload de fichiers</span>
                </div>
                <div class="flex items-center gap-3 text-sm">
                  <span :class="subscription.features.customBranding ? 'text-green-400' : 'text-white/40'">
                    {{ subscription.features.customBranding ? '✓' : '✗' }}
                  </span>
                  <span>Branding personnalisé</span>
                </div>
                <div class="flex items-center gap-3 text-sm">
                  <span :class="subscription.features.analyticsAccess ? 'text-green-400' : 'text-white/40'">
                    {{ subscription.features.analyticsAccess ? '✓' : '✗' }}
                  </span>
                  <span>Accès analytiques</span>
                </div>
                <div class="flex items-center gap-3 text-sm">
                  <span :class="subscription.features.prioritySupport ? 'text-green-400' : 'text-white/40'">
                    {{ subscription.features.prioritySupport ? '✓' : '✗' }}
                  </span>
                  <span>Support prioritaire</span>
                </div>
              </div>
            </div>

            <!-- Billing Info -->
            <div class="border-t border-white/20 pt-6 space-y-3 text-sm">
              <div class="flex justify-between">
                <span class="text-white/80">Période en cours</span>
                <span class="font-bold">
                  {{ formatDate(subscription.currentPeriodStart) }}
                </span>
              </div>
              <div class="flex justify-between">
                <span class="text-white/80">Prochaine facturation</span>
                <span class="font-bold">
                  {{ formatDate(subscription.currentPeriodEnd) }}
                </span>
              </div>
            </div>

            <!-- Upgrade Button -->
            <button
              v-if="subscription.plan === 'free'"
              @click="$router.push('/pricing')"
              class="w-full px-6 py-4 bg-white text-[#9c1ffb] rounded-xl hover:bg-gray-100 transition font-bold shadow-lg"
            >
              Passer à un plan supérieur
            </button>
          </div>
        </div>
      </div>
    </div>
  </ModernLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { userApi, type Subscription, apiClient } from '@/api';
import type { User } from '@/api';
import ModernLayout from '@/components/layout/ModernLayout.vue';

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
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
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

// Lifecycle
onMounted(() => {
  loadData();
});
</script>

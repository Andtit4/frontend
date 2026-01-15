<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
      <!-- Loading State -->
      <div v-if="loading" class="text-center">
        <div class="inline-block animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mb-4"></div>
        <h2 class="text-2xl font-bold text-gray-900 mb-2">Vérification en cours...</h2>
        <p class="text-gray-600">Veuillez patienter pendant que nous vérifions votre email</p>
      </div>

      <!-- Success State -->
      <div v-else-if="success" class="text-center">
        <div class="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
          <svg class="h-10 w-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
          </svg>
        </div>
        <h2 class="text-2xl font-bold text-gray-900 mb-2">Email vérifié avec succès !</h2>
        <p class="text-gray-600 mb-6">Votre adresse email a été confirmée. Vous pouvez maintenant accéder à toutes les fonctionnalités de la plateforme.</p>
        <router-link
          to="/dashboard"
          class="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg transition"
        >
          Accéder au tableau de bord
        </router-link>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="text-center">
        <div class="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-4">
          <svg class="h-10 w-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </div>
        <h2 class="text-2xl font-bold text-gray-900 mb-2">Vérification échouée</h2>
        <p class="text-gray-600 mb-6">{{ error }}</p>
        <div class="space-y-3">
          <button
            @click="resendEmail"
            :disabled="resending"
            class="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold px-6 py-3 rounded-lg transition"
          >
            {{ resending ? 'Envoi en cours...' : 'Renvoyer l\'email de vérification' }}
          </button>
          <router-link
            to="/dashboard"
            class="block text-blue-600 hover:text-blue-700 font-medium"
          >
            Retour au tableau de bord
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { apiClient } from '@/api/client';
import { useAuthStore } from '@/stores/auth';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const loading = ref(true);
const success = ref(false);
const error = ref<string | null>(null);
const resending = ref(false);

async function verifyEmail() {
  loading.value = true;
  error.value = null;
  success.value = false;

  try {
    const token = route.params.token as string;
    const response = await apiClient.get(`/auth/verify-email/${token}`);

    if (response.success) {
      success.value = true;
      // Rafraîchir les infos de l'utilisateur
      await authStore.fetchCurrentUser();
    } else {
      error.value = response.error || 'Une erreur est survenue lors de la vérification';
    }
  } catch (err: any) {
    error.value = err.message || 'Token de vérification invalide ou expiré';
  } finally {
    loading.value = false;
  }
}

async function resendEmail() {
  resending.value = true;
  try {
    const response = await apiClient.post('/auth/resend-verification');
    if (response.success) {
      alert('Un nouvel email de vérification a été envoyé à votre adresse email');
      router.push('/dashboard');
    } else {
      alert('Erreur: ' + (response.error || 'Impossible d\'envoyer l\'email'));
    }
  } catch (err: any) {
    alert('Erreur: ' + err.message);
  } finally {
    resending.value = false;
  }
}

onMounted(() => {
  verifyEmail();
});
</script>













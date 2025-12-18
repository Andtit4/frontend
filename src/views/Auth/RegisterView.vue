<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600 py-12">
    <div class="max-w-2xl w-full mx-4">
      <div class="bg-white rounded-2xl shadow-2xl p-8">
        <!-- Logo/Title -->
        <div class="text-center mb-8">
          <div class="text-4xl font-bold text-indigo-600 mb-2">AI</div>
          <h1 class="text-3xl font-bold text-gray-900">AI Assistant</h1>
          <p class="text-gray-600 mt-2">Créez votre compte gratuitement</p>
        </div>

        <!-- Form -->
        <form @submit.prevent="handleRegister" class="space-y-4">
          <!-- First Name & Last Name -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Prénom</label>
              <input
                v-model="formData.firstName"
                type="text"
                required
                class="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                placeholder="John"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Nom</label>
              <input
                v-model="formData.lastName"
                type="text"
                required
                class="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                placeholder="Doe"
              />
            </div>
          </div>

          <!-- Company Name -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Nom de la société</label>
            <input
              v-model="formData.companyName"
              type="text"
              required
              class="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              placeholder="Ma Société SAS"
            />
          </div>

          <!-- Email -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Email professionnel</label>
            <input
              v-model="formData.email"
              type="email"
              required
              class="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              placeholder="john@exemple.com"
            />
          </div>

          <!-- Password -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Mot de passe</label>
            <input
              v-model="formData.password"
              :type="showPassword ? 'text' : 'password'"
              required
              class="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              placeholder="••••••••"
            />
            <p class="text-xs text-gray-500 mt-1">
              8 caractères minimum, 1 majuscule, 1 minuscule, 1 chiffre
            </p>
          </div>

          <!-- Error Message -->
          <div v-if="authStore.error" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {{ authStore.error }}
          </div>

          <!-- Submit Button -->
          <button
            type="submit"
            :disabled="authStore.loading"
            class="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span v-if="!authStore.loading">Créer mon compte gratuitement</span>
            <span v-else>Création en cours...</span>
          </button>

          <!-- Login Link -->
          <div class="text-center text-sm">
            <span class="text-gray-600">Vous avez déjà un compte ?</span>
            <router-link to="/login" class="text-blue-600 hover:text-blue-700 font-medium ml-1">
              Se connecter
            </router-link>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();

const formData = reactive({
  firstName: '',
  lastName: '',
  companyName: '',
  email: '',
  password: '',
});

const showPassword = ref(false);

async function handleRegister() {
  authStore.clearError();

  if (
    !formData.email ||
    !formData.password ||
    !formData.firstName ||
    !formData.lastName ||
    !formData.companyName
  ) {
    return;
  }

  await authStore.register({
    email: formData.email,
    password: formData.password,
    firstName: formData.firstName,
    lastName: formData.lastName,
    companyName: formData.companyName,
  });
}
</script>

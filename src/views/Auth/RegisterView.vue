<template>
  <div class="min-h-screen flex">
    <!-- Left Side - Form -->
    <div class="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
      <div class="w-full max-w-md">
        <!-- Logo -->
        <div class="mb-8">
          <svg class="w-12 h-12" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M24 8L32 16L24 24L16 16L24 8Z" fill="#6B46FF"/>
            <path d="M24 24L32 32L24 40L16 32L24 24Z" fill="#A78BFA"/>
          </svg>
        </div>

        <!-- Title -->
        <div class="mb-8">
          <h1 class="text-4xl font-bold text-gray-900 mb-2">Create Account</h1>
          <p class="text-gray-600">Join us today ! Create your account to get started.</p>
        </div>

        <!-- Form -->
        <form @submit.prevent="handleRegister" class="space-y-4">
          <!-- First Name & Last Name -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-900 mb-2">
                First Name <span class="text-red-500">*</span>
              </label>
              <input
                v-model="formData.firstName"
                type="text"
                required
                class="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition bg-gray-50"
                placeholder="John"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-900 mb-2">
                Last Name <span class="text-red-500">*</span>
              </label>
              <input
                v-model="formData.lastName"
                type="text"
                required
                class="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition bg-gray-50"
                placeholder="Doe"
              />
            </div>
          </div>

          <!-- Company Name -->
          <div>
            <label class="block text-sm font-medium text-gray-900 mb-2">
              Company Name <span class="text-red-500">*</span>
            </label>
            <input
              v-model="formData.companyName"
              type="text"
              required
              class="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition bg-gray-50"
              placeholder="Your Company Inc."
            />
          </div>

          <!-- Email -->
          <div>
            <label class="block text-sm font-medium text-gray-900 mb-2">
              Email <span class="text-red-500">*</span>
            </label>
            <input
              v-model="formData.email"
              type="email"
              required
              class="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition bg-gray-50"
              placeholder="Enter your email address"
            />
          </div>

          <!-- Password -->
          <div>
            <label class="block text-sm font-medium text-gray-900 mb-2">
              Password <span class="text-red-500">*</span>
            </label>
            <div class="relative">
              <input
                v-model="formData.password"
                :type="showPassword ? 'text' : 'password'"
                required
                class="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition bg-gray-50"
                placeholder="Create password"
              />
              <button
                type="button"
                @click="showPassword = !showPassword"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <svg v-if="!showPassword" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                </svg>
                <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/>
                </svg>
              </button>
            </div>
            <p class="text-xs text-gray-500 mt-1.5">
              Min. 8 characters with 1 uppercase, 1 lowercase, 1 number
            </p>
          </div>

          <!-- Error Message -->
          <div v-if="authStore.error" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {{ authStore.error }}
          </div>

          <!-- Submit Button -->
          <button
            type="submit"
            :disabled="authStore.loading"
            class="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-semibold py-3.5 px-4 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-500/30 mt-6"
          >
            <span v-if="!authStore.loading">Create Account</span>
            <span v-else class="flex items-center justify-center">
              <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Creating account...
            </span>
          </button>

          <!-- Divider -->
          <div class="relative my-6">
            <div class="absolute inset-0 flex items-center">
              <div class="w-full border-t border-gray-200"></div>
            </div>
            <div class="relative flex justify-center text-sm">
              <span class="px-4 bg-white text-gray-500">Or, Sign up with</span>
            </div>
          </div>

          <!-- Google Sign Up -->
          <button
            type="button"
            class="w-full flex items-center justify-center gap-3 px-4 py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition font-medium text-gray-700"
          >
            <svg class="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Sign up with google
          </button>

          <!-- Login Link -->
          <div class="text-center text-sm mt-6">
            <span class="text-gray-600">Already have an account ?</span>
            <router-link to="/login" class="text-purple-600 hover:text-purple-700 font-semibold ml-1">
              Login here
            </router-link>
          </div>
        </form>
      </div>
    </div>

    <!-- Right Side - Illustration (Mirror of Login) -->
    <div class="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-indigo-900 via-purple-700 to-purple-600 relative overflow-hidden">
      <!-- Abstract Shapes - Mirrored composition -->
      <div class="absolute inset-0">
        <!-- Purple Circle Top Right -->
        <div class="absolute top-0 right-0 w-96 h-96 bg-purple-500 rounded-full opacity-30 translate-x-1/2 -translate-y-1/2"></div>
        <div class="absolute top-0 left-0 w-80 h-80 bg-purple-400 rounded-full opacity-20 -translate-x-1/3 -translate-y-1/3"></div>
        
        <!-- Cyan Square -->
        <div class="absolute bottom-20 right-20 w-32 h-48 bg-cyan-400 rounded-lg transform -rotate-12 shadow-2xl"></div>
        
        <!-- Yellow Star -->
        <svg class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-24 h-24" viewBox="0 0 100 100">
          <path d="M50 0 L61 39 L100 39 L69 61 L79 100 L50 78 L21 100 L31 61 L0 39 L39 39 Z" fill="#FBBF24"/>
        </svg>

        <!-- Blue Dark Circle Bottom Left -->
        <div class="absolute bottom-0 left-0 w-[600px] h-[600px] bg-indigo-950 rounded-full -translate-x-1/3 translate-y-1/3"></div>

        <!-- Geometric Patterns -->
        <div class="absolute top-20 left-32">
          <div class="flex gap-2">
            <div class="w-8 h-8 bg-orange-500 transform rotate-45"></div>
            <div class="w-8 h-8 bg-orange-600 transform rotate-45"></div>
          </div>
        </div>

        <!-- Waves Pattern -->
        <div class="absolute bottom-32 left-20">
          <svg class="w-32 h-16" viewBox="0 0 100 50">
            <path d="M0,25 Q25,0 50,25 T100,25" stroke="#3B82F6" stroke-width="2" fill="none" opacity="0.4"/>
            <path d="M0,30 Q25,5 50,30 T100,30" stroke="#3B82F6" stroke-width="2" fill="none" opacity="0.4"/>
            <path d="M0,35 Q25,10 50,35 T100,35" stroke="#3B82F6" stroke-width="2" fill="none" opacity="0.4"/>
          </svg>
        </div>

        <!-- Triangles -->
        <div class="absolute top-1/3 right-32">
          <svg class="w-24 h-32" viewBox="0 0 100 150">
            <path d="M50 0 L100 86.6 L0 86.6 Z" fill="#60A5FA" opacity="0.6"/>
            <path d="M50 63.4 L100 150 L0 150 Z" fill="#3B82F6" opacity="0.6"/>
          </svg>
        </div>

        <!-- Star Accent -->
        <svg class="absolute top-1/3 left-1/4 w-16 h-16" viewBox="0 0 100 100">
          <path d="M50 15 L55 45 L85 45 L60 60 L70 90 L50 75 L30 90 L40 60 L15 45 L45 45 Z" fill="white" opacity="0.8"/>
        </svg>

        <!-- Dots Pattern -->
        <div class="absolute bottom-1/4 right-1/4 grid grid-cols-4 gap-2">
          <div class="w-2 h-2 bg-purple-300 rounded-full"></div>
          <div class="w-2 h-2 bg-purple-300 rounded-full"></div>
          <div class="w-2 h-2 bg-purple-300 rounded-full"></div>
          <div class="w-2 h-2 bg-purple-300 rounded-full"></div>
        </div>

        <!-- Lines Pattern -->
        <div class="absolute top-1/2 left-1/3">
          <div class="space-y-1">
            <div class="w-24 h-1 bg-cyan-400"></div>
            <div class="w-24 h-1 bg-cyan-400"></div>
            <div class="w-24 h-1 bg-cyan-400"></div>
          </div>
        </div>

        <!-- Grid Dots Bottom Left -->
        <div class="absolute bottom-20 left-16">
          <div class="grid grid-cols-3 gap-3">
            <div class="w-3 h-3 bg-cyan-400 rounded-full"></div>
            <div class="w-3 h-3 bg-cyan-400 rounded-full"></div>
            <div class="w-3 h-3 bg-cyan-400 rounded-full"></div>
            <div class="w-3 h-3 bg-cyan-400 rounded-full"></div>
            <div class="w-3 h-3 bg-cyan-400 rounded-full"></div>
            <div class="w-3 h-3 bg-cyan-400 rounded-full"></div>
            <div class="w-3 h-3 bg-cyan-400 rounded-full"></div>
            <div class="w-3 h-3 bg-cyan-400 rounded-full"></div>
            <div class="w-3 h-3 bg-cyan-400 rounded-full"></div>
          </div>
        </div>

        <!-- Sunburst -->
        <div class="absolute bottom-1/3 left-1/4">
          <svg class="w-16 h-16" viewBox="0 0 100 100">
            <g fill="white" opacity="0.4">
              <rect x="48" y="0" width="4" height="20"/>
              <rect x="48" y="80" width="4" height="20"/>
              <rect x="0" y="48" width="20" height="4"/>
              <rect x="80" y="48" width="20" height="4"/>
              <rect x="15" y="15" width="4" height="20" transform="rotate(45 17 25)"/>
              <rect x="81" y="15" width="4" height="20" transform="rotate(-45 83 25)"/>
              <rect x="15" y="81" width="4" height="20" transform="rotate(-45 17 91)"/>
              <rect x="81" y="81" width="4" height="20" transform="rotate(45 83 91)"/>
            </g>
          </svg>
        </div>

        <!-- Circular Ripples -->
        <div class="absolute top-1/4 left-1/2">
          <div class="relative w-32 h-32">
            <div class="absolute inset-0 border-2 border-purple-300 rounded-full opacity-30"></div>
            <div class="absolute inset-4 border-2 border-purple-300 rounded-full opacity-40"></div>
            <div class="absolute inset-8 border-2 border-purple-300 rounded-full opacity-50"></div>
          </div>
        </div>

        <!-- Additional decorative elements -->
        <div class="absolute top-1/4 right-1/3 w-16 h-16 border-4 border-cyan-400 rounded-full opacity-40"></div>
        <div class="absolute bottom-1/2 right-1/4 w-12 h-12 bg-purple-400 rounded-lg transform rotate-45 opacity-50"></div>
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

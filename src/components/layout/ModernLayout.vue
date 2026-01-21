
<template>
    <div class="flex min-h-screen bg-gray-50">
      <!-- Mobile Overlay -->
      <div
        v-if="isMobileOpen"
        @click="toggleMobileSidebar"
        class="fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity"
      ></div>

      <!-- Sidebar -->
      <ModernSidebar 
        :is-mobile-open="isMobileOpen"
        @close="toggleMobileSidebar"
      />
  
      <!-- Main Content -->
      <div :class="[
        'flex-1 transition-all duration-300',
        'lg:ml-72'
      ]">
        <!-- Top Header -->
        <header class="sticky top-0 z-30 bg-white border-b border-gray-100 px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
          <div class="flex items-center justify-between gap-4">
            <!-- Mobile Menu Button -->
            <button
              @click="toggleMobileSidebar"
              class="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition"
            >
              <svg class="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
              </svg>
            </button>

            <div class="flex-1 min-w-0">
              <div v-if="showBackButton" class="mb-2">
                <button
                  @click="$router.back()"
                  class="text-[#9c1ffb] hover:text-purple-700 flex items-center gap-2 text-sm font-semibold transition"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
                  </svg>
                  Retour
                </button>
              </div>
              <h1 class="text-xl sm:text-2xl font-bold text-gray-900 truncate">{{ pageTitle }}</h1>
              <p class="text-xs sm:text-sm text-gray-500 truncate">{{ pageSubtitle }}</p>
            </div>

            <div class="flex items-center gap-2 sm:gap-4">
              <!-- Search Bar - Hidden on mobile -->
              <div class="hidden md:block relative">
                <input
                  type="text"
                  placeholder="Rechercher..."
                  class="w-48 lg:w-64 px-4 py-2 pl-10 rounded-xl border border-gray-200 focus:border-[#9c1ffb] focus:ring-2 focus:ring-[#9c1ffb]/20 outline-none transition text-sm"
                />
                <svg
                  class="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                </svg>
              </div>

              <!-- Mobile Search Button -->
              <button class="md:hidden p-2 rounded-xl hover:bg-gray-100 transition">
                <svg class="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                </svg>
              </button>
  
              <!-- Notifications -->
              <button class="relative p-2 rounded-xl hover:bg-gray-100 transition">
                <svg class="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path>
                </svg>
                <span class="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
            </div>
          </div>
        </header>
  
        <!-- Page Content -->
        <main class="p-4 sm:p-6 lg:p-8">
          <slot />
        </main>
      </div>
    </div>
  </template>
  
  <script setup lang="ts">
  import { ref, onMounted, onUnmounted } from 'vue';
  import { useRouter } from 'vue-router';
  import ModernSidebar from './ModernSidebar.vue';
  
  const router = useRouter();
  
  interface Props {
    pageTitle?: string;
    pageSubtitle?: string;
    showBackButton?: boolean;
  }
  
  withDefaults(defineProps<Props>(), {
    pageTitle: 'Dashboard',
    pageSubtitle: 'Bienvenue sur votre tableau de bord',
    showBackButton: false,
  });
  const isMobileOpen = ref(false);

  const toggleMobileSidebar = () => {
    isMobileOpen.value = !isMobileOpen.value;
  };

  // Close sidebar when clicking outside on mobile
  const handleResize = () => {
    if (window.innerWidth >= 1024) {
      isMobileOpen.value = false;
    }
  };

  onMounted(() => {
    window.addEventListener('resize', handleResize);
  });

  onUnmounted(() => {
    window.removeEventListener('resize', handleResize);
  });
  </script>
  
  
  
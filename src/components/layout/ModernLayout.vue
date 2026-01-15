<template>
  <div class="flex min-h-screen bg-gray-50">
    <!-- Sidebar -->
    <ModernSidebar />

    <!-- Main Content -->
    <div class="flex-1 ml-72 transition-all duration-300">
      <!-- Top Header -->
      <header class="sticky top-0 z-40 bg-white border-b border-gray-100 px-8 py-4">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-2xl font-bold text-gray-900">{{ pageTitle }}</h1>
            <p class="text-sm text-gray-500">{{ pageSubtitle }}</p>
          </div>
          <div class="flex items-center gap-4">
            <!-- Search Bar -->
            <div class="relative">
              <input
                type="text"
                placeholder="Rechercher..."
                class="w-64 px-4 py-2 pl-10 rounded-xl border border-gray-200 focus:border-[#9c1ffb] focus:ring-2 focus:ring-[#9c1ffb]/20 outline-none transition"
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
      <main class="p-8">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import ModernSidebar from './ModernSidebar.vue';

interface Props {
  pageTitle?: string;
  pageSubtitle?: string;
}

const props = withDefaults(defineProps<Props>(), {
  pageTitle: 'Dashboard',
  pageSubtitle: 'Bienvenue sur votre tableau de bord',
});

const route = useRoute();
</script>




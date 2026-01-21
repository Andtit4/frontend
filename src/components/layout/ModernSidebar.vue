<template>
  <aside
    :class="[
      'fixed left-0 top-0 h-screen bg-white shadow-xl transition-all duration-300 z-50',
      'lg:translate-x-0',
      isMobileOpen ? 'translate-x-0' : '-translate-x-full',
      isCollapsed && !isMobile ? 'w-20' : 'w-72'
    ]"
  >
    <!-- Logo et Toggle -->
    <div class="flex items-center justify-between px-4 sm:px-6 py-4 sm:py-5 border-b border-gray-100">
      <router-link to="/dashboard" class="flex items-center gap-3" @click="handleMobileClose">
        <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-[#9c1ffb] to-purple-700 flex items-center justify-center flex-shrink-0">
          <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
          </svg>
        </div>
        <span v-show="!isCollapsed || isMobile" class="text-lg sm:text-xl font-bold bg-gradient-to-r from-[#9c1ffb] to-purple-700 bg-clip-text text-transparent">
          Dzidzoe Brain
        </span>
      </router-link>
      <div class="flex items-center gap-2">
        <button
          v-if="isMobile"
          @click="handleMobileClose"
          class="p-2 rounded-lg hover:bg-gray-100 transition"
        >
          <svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
        <button
          v-else
          @click="toggleSidebar"
          class="p-2 rounded-lg hover:bg-gray-100 transition"
        >
          <svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
          </svg>
        </button>
      </div>
    </div>

    <!-- Profil Utilisateur -->
    <div class="px-4 sm:px-6 py-4 sm:py-6 border-b border-gray-100">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-[#9c1ffb] to-purple-600 flex items-center justify-center text-white font-bold text-base sm:text-lg flex-shrink-0">
          {{ userInitials }}
        </div>
        <div v-show="!isCollapsed || isMobile" class="flex-1 min-w-0">
          <h3 class="font-semibold text-gray-900 truncate text-sm sm:text-base">{{ userName }}</h3>
          <p class="text-xs sm:text-sm text-gray-500 truncate">{{ userEmail }}</p>
        </div>
      </div>
    </div>

    <!-- Navigation -->
    <nav class="px-2 sm:px-3 py-4 overflow-y-auto h-[calc(100vh-220px)]">
      <ul class="space-y-1">
        <li v-for="item in menuItems" :key="item.path">
          <router-link
            :to="item.path"
            @click="handleMobileClose"
            :class="[
              'flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl transition-all duration-200 text-sm sm:text-base',
              isActive(item.path)
                ? 'bg-gradient-to-r from-[#9c1ffb] to-purple-600 text-white shadow-lg shadow-purple-500/30'
                : 'text-gray-600 hover:bg-gray-50'
            ]"
          >
            <component :is="item.icon" class="w-5 h-5 flex-shrink-0" />
            <span v-show="!isCollapsed || isMobile" class="font-medium truncate">{{ item.label }}</span>
            <span
              v-if="'badge' in item && item.badge && (!isCollapsed || isMobile)"
              class="ml-auto px-2 py-1 text-xs rounded-full flex-shrink-0"
              :class="
                isActive(item.path)
                  ? 'bg-white/20 text-white'
                  : 'bg-[#9c1ffb]/10 text-[#9c1ffb]'
              "
            >
              {{ item.badge }}
            </span>
          </router-link>
        </li>
      </ul>

      <!-- Section Admin (si applicable) -->
      <div v-if="isAdmin" class="mt-6 pt-6 border-t border-gray-100">
        <p v-show="!isCollapsed || isMobile" class="px-3 sm:px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
          Administration
        </p>
        <ul class="space-y-1">
          <li v-for="item in adminMenuItems" :key="item.path">
            <router-link
              :to="item.path"
              @click="handleMobileClose"
              :class="[
                'flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl transition-all duration-200 text-sm sm:text-base',
                isActive(item.path)
                  ? 'bg-gradient-to-r from-[#9c1ffb] to-purple-600 text-white shadow-lg shadow-purple-500/30'
                  : 'text-gray-600 hover:bg-gray-50'
              ]"
            >
              <component :is="item.icon" class="w-5 h-5 flex-shrink-0" />
              <span v-show="!isCollapsed || isMobile" class="font-medium truncate">{{ item.label }}</span>
            </router-link>
          </li>
        </ul>
      </div>
    </nav>

    <!-- Footer Actions -->
    <div class="absolute bottom-0 left-0 right-0 px-3 py-4 border-t border-gray-100 bg-white">
      <button
        v-show="!isCollapsed || isMobile"
        @click="handleLogout"
        class="w-full flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl text-red-600 hover:bg-red-50 transition-all duration-200 text-sm sm:text-base"
      >
        <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
        </svg>
        <span class="font-medium">Déconnexion</span>
      </button>
      <button
        v-show="isCollapsed && !isMobile"
        @click="handleLogout"
        class="w-full flex items-center justify-center py-3 rounded-xl text-red-600 hover:bg-red-50 transition-all duration-200"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
        </svg>
      </button>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref, computed, h, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

interface Props {
  isMobileOpen?: boolean;
}

withDefaults(defineProps<Props>(), {
  isMobileOpen: false,
});

const emit = defineEmits<{
  close: [];
}>();

const route = useRoute();
const authStore = useAuthStore();

const isCollapsed = ref(false);
const isMobile = ref(false);

const handleMobileClose = () => {
  if (isMobile.value) {
    emit('close');
  }
};

const handleResize = () => {
  isMobile.value = window.innerWidth < 1024;
  if (!isMobile.value) {
    emit('close');
  }
};

onMounted(() => {
  handleResize();
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
});

const userName = computed(() => authStore.userFullName || 'Utilisateur');
const userEmail = computed(() => authStore.user?.email || '');
const userInitials = computed(() => {
  const name = userName.value;
  return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
});

const isAdmin = computed(() => authStore.user?.role === 'super_admin');

const toggleSidebar = () => {
  isCollapsed.value = !isCollapsed.value;
};

const isActive = (path: string) => {
  return route.path.startsWith(path);
};

const handleLogout = () => {
  authStore.logout();
};

// Icônes SVG comme composants
const DashboardIcon = () => h('svg', { class: 'w-5 h-5', fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z' })
]);

const AssistantsIcon = () => h('svg', { class: 'w-5 h-5', fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' })
]);

const LeadsIcon = () => h('svg', { class: 'w-5 h-5', fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z' })
]);

const OrdersIcon = () => h('svg', { class: 'w-5 h-5', fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z' })
]);

const ProfileIcon = () => h('svg', { class: 'w-5 h-5', fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' })
]);

const SettingsIcon = () => h('svg', { class: 'w-5 h-5', fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z' }),
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M15 12a3 3 0 11-6 0 3 3 0 016 0z' })
]);

const UsersIcon = () => h('svg', { class: 'w-5 h-5', fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' })
]);

const CompaniesIcon = () => h('svg', { class: 'w-5 h-5', fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' })
]);

// Menu items
const menuItems = computed(() => [
  { path: '/dashboard', label: 'Dashboard', icon: DashboardIcon },
  { path: '/assistants', label: 'Assistants', icon: AssistantsIcon },
  { path: '/leads', label: 'Leads', icon: LeadsIcon },
  { path: '/orders', label: 'Commandes', icon: OrdersIcon },
  { path: '/profile', label: 'Mon Profil', icon: ProfileIcon },
]);

const adminMenuItems = [
  { path: '/admin', label: 'Dashboard Admin', icon: SettingsIcon },
  { path: '/admin/users', label: 'Utilisateurs', icon: UsersIcon },
  { path: '/admin/companies', label: 'Entreprises', icon: CompaniesIcon },
  { path: '/admin/assistants', label: 'Assistants', icon: AssistantsIcon },
  { path: '/admin/orders', label: 'Commandes', icon: OrdersIcon },
];
</script>







<template>
  <ModernLayout
    page-title="Utilisateurs"
    :page-subtitle="`${pagination?.total || 0} utilisateurs enregistrés`"
    show-back-button
  >
    <div class="space-y-8">
      <!-- Filters -->
      <div class="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
        <div class="flex items-center gap-3 mb-6">
          <h3 class="text-xl font-bold text-gray-900">Filtres et recherche</h3>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-bold text-gray-900 mb-2">Rechercher</label>
            <input
              v-model="searchQuery"
              @input="debouncedSearch"
              type="text"
              placeholder="Nom, email..."
              class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white"
            />
          </div>
          <div>
            <label class="block text-sm font-bold text-gray-900 mb-2">Filtrer par rôle</label>
            <select
              v-model="roleFilter"
              @change="loadUsers"
              class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white"
            >
              <option value="">Tous les rôles</option>
              <option value="user">Utilisateur</option>
              <option value="admin">Admin</option>
              <option value="super_admin">Super Admin</option>
            </select>
          </div>
          <div class="flex items-end">
            <button
              @click="resetFilters"
              class="w-full px-4 py-3 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition font-semibold"
            >
              Réinitialiser
            </button>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="text-center py-20">
        <div class="inline-block animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-[#9c1ffb]"></div>
        <p class="text-gray-600 mt-6 font-medium text-lg">Chargement des utilisateurs...</p>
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

      <!-- Users Table -->
      <div v-else class="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gradient-to-r from-gray-50 to-gray-100">
              <tr>
                <th class="px-6 py-4 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">
                  Utilisateur
                </th>
                <th class="px-6 py-4 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">
                  Entreprise
                </th>
                <th class="px-6 py-4 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">
                  Plan
                </th>
                <th class="px-6 py-4 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">
                  Rôle
                </th>
                <th class="px-6 py-4 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">
                  Assistants
                </th>
                <th class="px-6 py-4 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">
                  Statut
                </th>
                <th class="px-6 py-4 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr
                v-for="user in users"
                :key="user._id"
                class="hover:bg-gray-50 transition-colors cursor-pointer"
                @click="$router.push(`/admin/users/${user._id}`)"
              >
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="flex items-center gap-3">
                    <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 text-white flex items-center justify-center font-bold text-sm shadow-md">
                      {{ getUserInitials(user) }}
                    </div>
                    <div>
                      <div class="text-base font-bold text-gray-900">
                        {{ user.firstName }} {{ user.lastName }}
                      </div>
                      <div class="text-sm text-gray-600">{{ user.email }}</div>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm font-medium text-gray-900">{{ user.company.name }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span
                    :class="getPlanColorClass(user.subscription?.plan)"
                    class="px-3 py-1.5 inline-flex text-xs font-bold rounded-xl"
                  >
                    {{ getPlanLabel(user.subscription?.plan) }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span
                    :class="getRoleColorClass(user.role)"
                    class="px-3 py-1.5 inline-flex text-xs font-bold rounded-xl"
                  >
                    {{ getRoleLabel(user.role) }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-base font-bold text-gray-900">{{ user.assistantsCount || 0 }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span
                    :class="user.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
                    class="px-3 py-1.5 inline-flex text-xs font-bold rounded-xl"
                  >
                    {{ user.isActive ? 'Actif' : 'Inactif' }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap" @click.stop>
                  <button
                    @click="$router.push(`/admin/users/${user._id}`)"
                    class="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-lg transition text-xs"
                  >
                    Détails
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div v-if="pagination && pagination.pages > 1" class="flex justify-center gap-3 py-6">
          <button
            v-for="page in pagination.pages"
            :key="page"
            @click="changePage(page)"
            :class="page === pagination.page ? 'bg-gradient-to-r from-[#9c1ffb] to-purple-600 text-white shadow-2xl scale-110' : 'bg-white text-gray-700 hover:bg-gray-50'"
            class="px-6 py-3 rounded-xl border-2 font-bold transition-all duration-300 hover:scale-105"
          >
            {{ page }}
          </button>
        </div>
      </div>
    </div>
  </ModernLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { adminApi, type UserWithDetails, type Pagination } from '@/api';
import ModernLayout from '@/components/layout/ModernLayout.vue';

// State
const loading = ref(true);
const error = ref<string | null>(null);
const users = ref<UserWithDetails[]>([]);
const pagination = ref<Pagination | null>(null);

const searchQuery = ref('');
const roleFilter = ref('');
const currentPage = ref(1);

// Methods
let searchTimeout: ReturnType<typeof setTimeout>;

const debouncedSearch = () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    currentPage.value = 1;
    loadUsers();
  }, 500);
};

async function loadUsers() {
  loading.value = true;
  error.value = null;

  try {
    const response = await adminApi.getUsers({
      page: currentPage.value,
      limit: 20,
      search: searchQuery.value || undefined,
      role: roleFilter.value || undefined
    });

    if (response.success && response.data) {
      users.value = response.data.users;
      pagination.value = response.data.pagination;
    } else {
      error.value = response.error || 'Erreur lors du chargement';
    }
  } catch (err: any) {
    error.value = err.message || 'Erreur lors du chargement';
  } finally {
    loading.value = false;
  }
}

function changePage(page: number) {
  currentPage.value = page;
  loadUsers();
}

function resetFilters() {
  searchQuery.value = '';
  roleFilter.value = '';
  currentPage.value = 1;
  loadUsers();
}

function getUserInitials(user: any): string {
  return `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
}

function getPlanLabel(plan?: string): string {
  const labels: Record<string, string> = {
    free: 'Gratuit',
    basic: 'Basic',
    pro: 'Pro'
  };
  return plan ? labels[plan] || plan : '-';
}

function getPlanColorClass(plan?: string): string {
  const colors: Record<string, string> = {
    free: 'bg-gray-100 text-gray-800',
    basic: 'bg-blue-100 text-blue-800',
    pro: 'bg-purple-100 text-purple-800'
  };
  return plan ? colors[plan] || 'bg-gray-100 text-gray-800' : 'bg-gray-100 text-gray-800';
}

function getRoleLabel(role: string): string {
  const labels: Record<string, string> = {
    user: 'Utilisateur',
    admin: 'Admin',
    super_admin: 'Super Admin'
  };
  return labels[role] || role;
}

function getRoleColorClass(role: string): string {
  const colors: Record<string, string> = {
    user: 'bg-gray-100 text-gray-800',
    admin: 'bg-orange-100 text-orange-800',
    super_admin: 'bg-red-100 text-red-800'
  };
  return colors[role] || 'bg-gray-100 text-gray-800';
}

// Lifecycle
onMounted(() => {
  loadUsers();
});
</script>













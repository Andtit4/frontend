<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-7xl mx-auto px-4">
      <!-- Header -->
      <div class="mb-8">
        <button
          @click="$router.push('/admin')"
          class="text-blue-600 hover:text-blue-700 flex items-center gap-2 mb-4"
        >
          ← Retour à l'administration
        </button>
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-3xl font-bold text-gray-900">Utilisateurs</h1>
            <p class="text-gray-600 mt-2">{{ pagination?.total || 0 }} utilisateurs enregistrés</p>
          </div>
        </div>
      </div>

      <!-- Filters -->
      <div class="bg-white rounded-xl shadow-sm p-6 mb-6">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Rechercher</label>
            <input
              v-model="searchQuery"
              @input="debouncedSearch"
              type="text"
              placeholder="Nom, email..."
              class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Filtrer par rôle</label>
            <select
              v-model="roleFilter"
              @change="loadUsers"
              class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
              class="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
            >
              Réinitialiser
            </button>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="flex justify-center items-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        {{ error }}
      </div>

      <!-- Users Table -->
      <div v-else class="bg-white rounded-xl shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Utilisateur
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Entreprise
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Plan
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rôle
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Assistants
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Statut
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr
                v-for="user in users"
                :key="user._id"
                class="hover:bg-gray-50 transition cursor-pointer"
                @click="$router.push(`/admin/users/${user._id}`)"
              >
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="flex items-center">
                    <div class="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-semibold text-sm">
                      {{ getUserInitials(user) }}
                    </div>
                    <div class="ml-4">
                      <div class="text-sm font-medium text-gray-900">
                        {{ user.firstName }} {{ user.lastName }}
                      </div>
                      <div class="text-sm text-gray-500">{{ user.email }}</div>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm text-gray-900">{{ user.company.name }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span
                    :class="getPlanColorClass(user.subscription?.plan)"
                    class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full"
                  >
                    {{ getPlanLabel(user.subscription?.plan) }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span
                    :class="getRoleColorClass(user.role)"
                    class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full"
                  >
                    {{ getRoleLabel(user.role) }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {{ user.assistantsCount || 0 }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span
                    :class="user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
                    class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full"
                  >
                    {{ user.isActive ? 'Actif' : 'Inactif' }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium" @click.stop>
                  <button
                    @click="$router.push(`/admin/users/${user._id}`)"
                    class="text-blue-600 hover:text-blue-900 mr-3"
                  >
                    Détails
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div v-if="pagination" class="bg-gray-50 px-6 py-3 flex items-center justify-between border-t border-gray-200">
          <div class="text-sm text-gray-700">
            Page {{ pagination.page }} sur {{ pagination.pages }}
          </div>
          <div class="flex gap-2">
            <button
              @click="changePage(pagination.page - 1)"
              :disabled="pagination.page <= 1"
              class="px-3 py-1 bg-white border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Précédent
            </button>
            <button
              @click="changePage(pagination.page + 1)"
              :disabled="pagination.page >= pagination.pages"
              class="px-3 py-1 bg-white border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Suivant
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { adminApi, type UserWithDetails, type Pagination } from '@/api';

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













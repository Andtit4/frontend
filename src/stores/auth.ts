import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { authApi, type User, type RegisterData, type LoginData } from '@/api';
import router from '@/router';

/**
 * Store d'authentification
 */
export const useAuthStore = defineStore('auth', () => {
  // State
  const user = ref<User | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Getters
  const isAuthenticated = computed(() => !!user.value);
  const userFullName = computed(() => {
    if (!user.value) return '';
    return `${user.value.firstName} ${user.value.lastName}`;
  });
  const companyName = computed(() => user.value?.company?.name || '');

  /**
   * Inscription
   */
  async function register(data: RegisterData): Promise<boolean> {
    loading.value = true;
    error.value = null;

    try {
      const response = await authApi.register(data);
      
      if (response.success && response.data) {
        user.value = response.data.user;
        // Stocker le token dans localStorage
        if (response.data.token) {
          localStorage.setItem('auth_token', response.data.token);
        }
        await router.push('/dashboard');
        return true;
      }
      
      error.value = response.error || 'Erreur lors de l\'inscription';
      return false;
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de l\'inscription';
      error.value = errorMessage;
      return false;
    } finally {
      loading.value = false;
    }
  }

  /**
   * Connexion
   */
  async function login(data: LoginData): Promise<boolean> {
    loading.value = true;
    error.value = null;

    try {
      const response = await authApi.login(data);
      
      if (response.success && response.data) {
        user.value = response.data.user;
        // Stocker le token dans localStorage
        if (response.data.token) {
          localStorage.setItem('auth_token', response.data.token);
        }
        await router.push('/dashboard');
        return true;
      }
      
      error.value = response.error || 'Erreur lors de la connexion';
      return false;
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de la connexion';
      error.value = errorMessage;
      return false;
    } finally {
      loading.value = false;
    }
  }

  /**
   * Déconnexion
   */
  async function logout(): Promise<void> {
    try {
      // Seulement si on est authentifié
      if (user.value) {
        await authApi.logout();
      }
    } catch (err) {
      // Ignorer les erreurs de logout (ex: déjà déconnecté)
      console.debug('Erreur lors de la déconnexion (ignorée):', err);
    } finally {
      user.value = null;
      // Supprimer le token du localStorage
      localStorage.removeItem('auth_token');
      await router.push('/login');
    }
  }

  /**
   * Charger l'utilisateur courant
   */
  async function fetchCurrentUser(): Promise<boolean> {
    loading.value = true;
    error.value = null;

    try {
      const response = await authApi.getCurrentUser();
      
      if (response.success && response.data) {
        user.value = response.data.user;
        return true;
      }
      
      return false;
    } catch (err) {
      console.error('Erreur lors de la récupération de l\'utilisateur:', err);
      return false;
    } finally {
      loading.value = false;
    }
  }

  /**
   * Réinitialiser les erreurs
   */
  function clearError(): void {
    error.value = null;
  }

  /**
   * Nettoyer l'état local (sans appel API)
   */
  function clearLocalState(): void {
    user.value = null;
    error.value = null;
    // Supprimer le token du localStorage
    localStorage.removeItem('auth_token');
  }

  return {
    // State
    user,
    loading,
    error,
    
    // Getters
    isAuthenticated,
    userFullName,
    companyName,
    
    // Actions
    register,
    login,
    logout,
    fetchCurrentUser,
    clearError,
    clearLocalState,
  };
});


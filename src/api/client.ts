import axios from 'axios';
import type { AxiosInstance, AxiosError, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { API_CONFIG } from '@/config/api';
import { useAuthStore } from '@/stores/auth';
import router from '@/router';

/**
 * Interface pour les réponses API standardisées
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

/**
 * Client API Axios configuré
 */
class ApiClient {
  private instance: AxiosInstance;

  constructor() {
    this.instance = axios.create({
      baseURL: `${API_CONFIG.baseURL}/api/${API_CONFIG.version}`,
      timeout: API_CONFIG.timeout,
      withCredentials: API_CONFIG.withCredentials,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  /**
   * Configuration des intercepteurs
   */
  private setupInterceptors(): void {
    // Intercepteur de requête
    this.instance.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        // Ajouter le token d'authentification si disponible
        const token = localStorage.getItem('auth_token');
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }

        // Pour FormData, supprimer Content-Type pour laisser le navigateur ajouter le boundary
        if (config.data instanceof FormData && config.headers) {
          delete config.headers['Content-Type'];
        }
        return config;
      },
      (error: AxiosError) => {
        return Promise.reject(error);
      }
    );

    // Intercepteur de réponse
    this.instance.interceptors.response.use(
      (response: AxiosResponse) => {
        return response;
      },
      async (error: AxiosError<ApiResponse>) => {
        // Gérer les erreurs 401 (Non autorisé)
        if (error.response?.status === 401) {
          const url = error.config?.url || '';
          
          // Ne pas déclencher logout si on est déjà sur /auth/logout ou /auth/register ou /auth/login
          if (!url.includes('/auth/logout') && !url.includes('/auth/register') && !url.includes('/auth/login')) {
            const authStore = useAuthStore();
            // Nettoyer l'état local sans appeler l'API
            authStore.clearLocalState();
            router.push('/login');
          }
        }

        // Gérer les erreurs 403 (Interdit)
        if (error.response?.status === 403) {
          console.error('Accès interdit');
        }

        // Gérer les erreurs 500 (Erreur serveur)
        if (error.response?.status === 500) {
          console.error('Erreur serveur interne');
        }

        return Promise.reject(error);
      }
    );
  }

  /**
   * GET request
   */
  async get<T>(url: string, params?: Record<string, unknown>): Promise<ApiResponse<T>> {
    const response = await this.instance.get<ApiResponse<T>>(url, { params });
    return response.data;
  }

  /**
   * POST request
   */
  async post<T>(url: string, data?: unknown): Promise<ApiResponse<T>> {
    const response = await this.instance.post<ApiResponse<T>>(url, data);
    return response.data;
  }

  /**
   * PUT request
   */
  async put<T>(url: string, data?: unknown): Promise<ApiResponse<T>> {
    const response = await this.instance.put<ApiResponse<T>>(url, data);
    return response.data;
  }

  /**
   * DELETE request
   */
  async delete<T>(url: string): Promise<ApiResponse<T>> {
    const response = await this.instance.delete<ApiResponse<T>>(url);
    return response.data;
  }

  /**
   * Instance Axios brute pour cas spéciaux
   */
  get axios(): AxiosInstance {
    return this.instance;
  }
}

// Export singleton
const apiClient = new ApiClient();
export { apiClient };
export default apiClient;


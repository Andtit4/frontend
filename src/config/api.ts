/**
 * Configuration de l'API
 */

export const API_CONFIG = {
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  version: import.meta.env.VITE_API_VERSION || 'v1',
  timeout: 30000,
  withCredentials: true, // Important pour les cookies JWT
} as const;

/**
 * Endpoints de l'API
 */
export const API_ENDPOINTS = {
  // Authentication
  auth: {
    register: '/auth/register',
    login: '/auth/login',
    logout: '/auth/logout',
    me: '/auth/me',
  },
  
  // Assistants
  assistants: {
    list: '/assistants',
    create: '/assistants',
    get: (id: string) => `/assistants/${id}`,
    update: (id: string) => `/assistants/${id}`,
    delete: (id: string) => `/assistants/${id}`,
    embed: (id: string) => `/assistants/${id}/embed`,
  },
  
  // Health
  health: '/health',
} as const;

/**
 * Construire l'URL complète d'un endpoint
 */
export function buildApiUrl(endpoint: string): string {
  return `${API_CONFIG.baseURL}/api/${API_CONFIG.version}${endpoint}`;
}














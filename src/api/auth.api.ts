import { apiClient } from './client';
import type { ApiResponse } from './client';
import { API_ENDPOINTS } from '@/config/api';

/**
 * Interface User
 */
export interface User {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  company: {
    _id: string;
    name: string;
    domain?: string;
    logo?: string;
  };
  isActive: boolean;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Données d'inscription
 */
export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  companyName: string;
}

/**
 * Données de connexion
 */
export interface LoginData {
  email: string;
  password: string;
}

/**
 * Réponse auth avec token
 */
export interface AuthResponse {
  user: User;
  token: string;
}

/**
 * API d'authentification
 */
export const authApi = {
  /**
   * Inscription d'un nouvel utilisateur
   */
  async register(data: RegisterData): Promise<ApiResponse<AuthResponse>> {
    return apiClient.post<AuthResponse>(API_ENDPOINTS.auth.register, data);
  },

  /**
   * Connexion d'un utilisateur
   */
  async login(data: LoginData): Promise<ApiResponse<AuthResponse>> {
    return apiClient.post<AuthResponse>(API_ENDPOINTS.auth.login, data);
  },

  /**
   * Déconnexion
   */
  async logout(): Promise<ApiResponse<null>> {
    return apiClient.post<null>(API_ENDPOINTS.auth.logout);
  },

  /**
   * Récupérer l'utilisateur connecté
   */
  async getCurrentUser(): Promise<ApiResponse<{ user: User }>> {
    return apiClient.get<{ user: User }>(API_ENDPOINTS.auth.me);
  },
};

export default authApi;


import { apiClient } from './client';
import type { ApiResponse } from './client';
import type { User } from './auth.api';

/**
 * Interface Subscription
 */
export interface Subscription {
  _id: string;
  company: {
    _id: string;
    name: string;
    domain?: string;
  };
  plan: 'free' | 'basic' | 'pro';
  status: 'active' | 'inactive' | 'canceled' | 'past_due';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  features: {
    maxAssistants: number;
    maxConversations: number;
    maxDocuments: number;
    fileUpload: boolean;
    customBranding: boolean;
    analyticsAccess: boolean;
    prioritySupport: boolean;
  };
  usage: {
    assistants: number;
    conversations: number;
    documents: number;
  };
  createdAt: string;
  updatedAt: string;
}

/**
 * Données de mise à jour du profil
 */
export interface UpdateProfileData {
  firstName?: string;
  lastName?: string;
  email?: string;
}

/**
 * Données de changement de mot de passe
 */
export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

/**
 * API des utilisateurs
 */
export const userApi = {
  /**
   * Récupérer le profil de l'utilisateur connecté
   */
  async getProfile(): Promise<ApiResponse<{ user: User }>> {
    return apiClient.get<{ user: User }>('/users/profile');
  },

  /**
   * Mettre à jour le profil
   */
  async updateProfile(data: UpdateProfileData): Promise<ApiResponse<{ user: User }>> {
    return apiClient.put<{ user: User }>('/users/profile', data);
  },

  /**
   * Récupérer l'abonnement
   */
  async getSubscription(): Promise<ApiResponse<{ subscription: Subscription }>> {
    return apiClient.get<{ subscription: Subscription }>('/users/subscription');
  },

  /**
   * Changer le mot de passe
   */
  async changePassword(data: ChangePasswordData): Promise<ApiResponse<null>> {
    return apiClient.put<null>('/users/password', data);
  },

  /**
   * Récupérer les plans d'abonnement disponibles
   */
  async getPlans(): Promise<ApiResponse<{ plans: any[] }>> {
    return apiClient.get<{ plans: any[] }>('/subscriptions/plans');
  },

  /**
   * Créer une session Stripe Checkout
   */
  async createCheckoutSession(planId: string): Promise<ApiResponse<{ checkoutUrl: string }>> {
    return apiClient.post<{ checkoutUrl: string }>('/subscriptions/checkout', { planId });
  },

  /**
   * Vérifier une session Stripe et mettre à jour l'abonnement
   */
  async verifySession(sessionId: string): Promise<ApiResponse<{ paid: boolean; subscription?: any }>> {
    return apiClient.get<{ paid: boolean; subscription?: any }>(`/subscriptions/verify-session/${sessionId}`);
  },
};

export default userApi;













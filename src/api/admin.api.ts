import { apiClient } from './client';
import type { ApiResponse } from './client';
import type { User } from './auth.api';
import type { Subscription } from './user.api';

/**
 * Interface pour les statistiques globales
 */
export interface GlobalStats {
  stats: {
    users: number;
    companies: number;
    assistants: number;
    conversations: number;
    messages: number;
    activeSubscriptions: number;
  };
  subscriptionsByPlan: Array<{
    _id: string;
    count: number;
  }>;
  recentUsers: User[];
  topAssistants: Array<{
    _id: string;
    name: string;
    totalConversations: number;
    totalMessages: number;
    company: {
      _id: string;
      name: string;
    };
  }>;
}

/**
 * Interface pour un utilisateur avec détails
 */
export interface UserWithDetails extends User {
  subscription?: Subscription;
  assistantsCount?: number;
}

/**
 * Interface pour les détails d'un utilisateur
 */
export interface UserDetails {
  user: User;
  subscription: Subscription | null;
  assistants: Array<{
    _id: string;
    name: string;
    domain: string;
    isPublished: boolean;
    totalConversations: number;
    totalMessages: number;
    createdAt: string;
  }>;
  conversations: Array<{
    _id: string;
    assistant: {
      _id: string;
      name: string;
    };
    status: string;
    createdAt: string;
    messages: any[];
  }>;
}

/**
 * Interface pour une entreprise
 */
export interface CompanyWithStats {
  _id: string;
  name: string;
  domain?: string;
  logo?: string;
  usersCount: number;
  assistantsCount: number;
  subscription?: {
    plan: string;
    status: string;
  };
  createdAt: string;
}

/**
 * Interface pour un plan d'abonnement
 */
export interface SubscriptionPlanModel {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  currency: string;
  interval: 'month' | 'year';
  features: {
    maxAssistants: number;
    maxConversations: number;
    maxDocuments: number;
    fileUpload: boolean;
    customBranding: boolean;
    analyticsAccess: boolean;
    prioritySupport: boolean;
  };
  isActive: boolean;
  isDefault: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * Interface pour un assistant (admin)
 */
export interface AssistantAdmin {
  _id: string;
  name: string;
  domain: string;
  company: {
    _id: string;
    name: string;
  };
  createdBy: {
    _id: string;
    firstName: string;
    lastName: string;
  };
  isActive: boolean;
  isPublished: boolean;
  totalConversations: number;
  totalMessages: number;
  createdAt: string;
}

/**
 * Interface pour un log email
 */
export interface EmailLogModel {
  _id: string;
  to: string;
  from: string;
  subject: string;
  template: string;
  status: 'sent' | 'failed' | 'pending';
  error?: string;
  user?: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  company?: {
    _id: string;
    name: string;
  };
  sentAt?: string;
  createdAt: string;
}

/**
 * Interface pagination
 */
export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

/**
 * API d'administration
 */
export const adminApi = {
  /**
   * Récupérer les statistiques globales
   */
  async getGlobalStats(): Promise<ApiResponse<GlobalStats>> {
    return apiClient.get<GlobalStats>('/admin/stats');
  },

  /**
   * Récupérer la liste des utilisateurs
   */
  async getUsers(params?: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
  }): Promise<ApiResponse<{ users: UserWithDetails[]; pagination: Pagination }>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.search) queryParams.append('search', params.search);
    if (params?.role) queryParams.append('role', params.role);

    return apiClient.get<{ users: UserWithDetails[]; pagination: Pagination }>(
      `/admin/users?${queryParams.toString()}`
    );
  },

  /**
   * Récupérer les détails d'un utilisateur
   */
  async getUserDetails(userId: string): Promise<ApiResponse<UserDetails>> {
    return apiClient.get<UserDetails>(`/admin/users/${userId}`);
  },

  /**
   * Modifier le rôle d'un utilisateur
   */
  async updateUserRole(
    userId: string,
    role: string
  ): Promise<ApiResponse<{ user: User }>> {
    return apiClient.put<{ user: User }>(`/admin/users/${userId}/role`, { role });
  },

  /**
   * Activer/désactiver un utilisateur
   */
  async updateUserStatus(
    userId: string,
    isActive: boolean
  ): Promise<ApiResponse<{ user: User }>> {
    return apiClient.put<{ user: User }>(`/admin/users/${userId}/status`, { isActive });
  },

  /**
   * Supprimer un utilisateur
   */
  async deleteUser(userId: string): Promise<ApiResponse<null>> {
    return apiClient.delete<null>(`/admin/users/${userId}`);
  },

  /**
   * Récupérer la liste des entreprises
   */
  async getCompanies(params?: {
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<{ companies: CompanyWithStats[]; pagination: Pagination }>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    return apiClient.get<{ companies: CompanyWithStats[]; pagination: Pagination }>(
      `/admin/companies?${queryParams.toString()}`
    );
  },

  /**
   * Activer/désactiver une entreprise
   */
  async updateCompanyStatus(
    companyId: string,
    isActive: boolean
  ): Promise<ApiResponse<{ company: CompanyWithStats }>> {
    return apiClient.put<{ company: CompanyWithStats }>(`/admin/companies/${companyId}/status`, { isActive });
  },

  /**
   * Supprimer une entreprise
   */
  async deleteCompany(companyId: string): Promise<ApiResponse<null>> {
    return apiClient.delete<null>(`/admin/companies/${companyId}`);
  },

  /**
   * Modifier l'abonnement d'une entreprise
   */
  async updateSubscription(
    subscriptionId: string,
    data: {
      plan?: string;
      features?: Partial<Subscription['features']>;
    }
  ): Promise<ApiResponse<{ subscription: Subscription }>> {
    return apiClient.put<{ subscription: Subscription }>(
      `/admin/subscriptions/${subscriptionId}`,
      data
    );
  },

  /**
   * Récupérer tous les plans
   */
  async getPlans(): Promise<ApiResponse<{ plans: SubscriptionPlanModel[] }>> {
    return apiClient.get<{ plans: SubscriptionPlanModel[] }>('/admin/plans');
  },

  /**
   * Créer un plan
   */
  async createPlan(data: Partial<SubscriptionPlanModel>): Promise<ApiResponse<{ plan: SubscriptionPlanModel }>> {
    return apiClient.post<{ plan: SubscriptionPlanModel }>('/admin/plans', data);
  },

  /**
   * Modifier un plan
   */
  async updatePlan(
    planId: string,
    data: Partial<SubscriptionPlanModel>
  ): Promise<ApiResponse<{ plan: SubscriptionPlanModel }>> {
    return apiClient.put<{ plan: SubscriptionPlanModel }>(`/admin/plans/${planId}`, data);
  },

  /**
   * Supprimer un plan
   */
  async deletePlan(planId: string): Promise<ApiResponse<null>> {
    return apiClient.delete<null>(`/admin/plans/${planId}`);
  },

  /**
   * Récupérer tous les assistants (simple)
   */
  async getAllAssistants(params?: {
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<{ assistants: AssistantAdmin[]; pagination: Pagination }>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    return apiClient.get<{ assistants: AssistantAdmin[]; pagination: Pagination }>(
      `/admin/assistants?${queryParams.toString()}`
    );
  },

  /**
   * Récupérer tous les assistants avec filtres avancés
   */
  async getAssistantsAdmin(params?: {
    page?: number;
    limit?: number;
    search?: string;
    companyId?: string;
    userId?: string;
  }): Promise<ApiResponse<any>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.search) queryParams.append('search', params.search);
    if (params?.companyId) queryParams.append('companyId', params.companyId);
    if (params?.userId) queryParams.append('userId', params.userId);

    return apiClient.get<any>(
      `/admin/assistants?${queryParams.toString()}`
    );
  },

  /**
   * Activer/désactiver un assistant
   */
  async updateAssistantStatus(
    assistantId: string,
    isActive: boolean
  ): Promise<ApiResponse<{ assistant: AssistantAdmin }>> {
    return apiClient.put<{ assistant: AssistantAdmin }>(
      `/admin/assistants/${assistantId}/status`,
      { isActive }
    );
  },

  /**
   * Supprimer un assistant
   */
  async deleteAssistant(assistantId: string): Promise<ApiResponse<null>> {
    return apiClient.delete<null>(`/admin/assistants/${assistantId}`);
  },

  /**
   * Récupérer l'historique des emails
   */
  async getEmailLogs(params?: {
    page?: number;
    limit?: number;
    status?: string;
    template?: string;
  }): Promise<ApiResponse<{ emails: EmailLogModel[]; pagination: Pagination }>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.status) queryParams.append('status', params.status);
    if (params?.template) queryParams.append('template', params.template);

    return apiClient.get<{ emails: EmailLogModel[]; pagination: Pagination }>(
      `/admin/emails?${queryParams.toString()}`
    );
  },

  /**
   * Récupérer toutes les commandes
   */
  async getAllOrders(params?: {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
  }): Promise<ApiResponse<any>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.status) queryParams.append('status', params.status);
    if (params?.search) queryParams.append('search', params.search);

    return apiClient.get<any>(`/admin/orders?${queryParams.toString()}`);
  },

  /**
   * Récupérer les détails d'une commande
   */
  async getOrderDetails(orderId: string): Promise<ApiResponse<any>> {
    return apiClient.get<any>(`/admin/orders/${orderId}`);
  },

  /**
   * Modifier le statut d'une commande
   */
  async updateOrderStatus(orderId: string, status: string): Promise<ApiResponse<any>> {
    return apiClient.put<any>(`/admin/orders/${orderId}/status`, { status });
  },

  /**
   * Récupérer les détails complets d'un assistant
   */
  async getAssistantDetails(assistantId: string): Promise<ApiResponse<any>> {
    return apiClient.get<any>(`/admin/assistants/${assistantId}/details`);
  },
};

export default adminApi;

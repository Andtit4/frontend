import { apiClient } from './client';
import type { ApiResponse } from './client';

/**
 * Statut d'un lead
 */
export enum LeadStatus {
  NEW = 'new',
  CONTACTED = 'contacted',
  QUALIFIED = 'qualified',
  CONVERTED = 'converted',
  LOST = 'lost'
}

/**
 * Interface pour un lead
 */
export interface Lead {
  _id: string;
  assistant: {
    _id: string;
    name: string;
  };
  conversation: string;
  name: string;
  whatsapp?: string;
  email?: string;
  phone?: string;
  interestedIn?: string;
  message?: string;
  source?: string;
  metadata?: Record<string, any>;
  status: LeadStatus;
  notes?: string;
  assignedTo?: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Statistiques des leads
 */
export interface LeadsStats {
  total: number;
  new: number;
  contacted: number;
  qualified: number;
  converted: number;
  lost: number;
  conversionRate: number;
}

/**
 * API client pour les leads
 */
export const leadsApi = {
  /**
   * Liste des leads
   */
  async getLeads(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    assistantId?: string;
  }): Promise<ApiResponse<{
    leads: Lead[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  }>> {
    return apiClient.get('/leads', { params });
  },

  /**
   * Détails d'un lead
   */
  async getLead(leadId: string): Promise<ApiResponse<{ lead: Lead }>> {
    return apiClient.get(`/leads/${leadId}`);
  },

  /**
   * Modifier un lead
   */
  async updateLead(leadId: string, data: {
    status?: LeadStatus;
    notes?: string;
    assignedTo?: string;
  }): Promise<ApiResponse<{ lead: Lead }>> {
    return apiClient.put(`/leads/${leadId}`, data);
  },

  /**
   * Supprimer un lead
   */
  async deleteLead(leadId: string): Promise<ApiResponse<null>> {
    return apiClient.delete(`/leads/${leadId}`);
  },

  /**
   * Statistiques des leads
   */
  async getStats(assistantId?: string): Promise<ApiResponse<{ stats: LeadsStats }>> {
    return apiClient.get('/leads/stats', { params: { assistantId } });
  },

  /**
   * Créer un lead (depuis le widget - public)
   */
  async createLeadFromWidget(data: {
    assistantId: string;
    conversationId: string;
    name: string;
    whatsapp?: string;
    email?: string;
    phone?: string;
    interestedIn?: string;
    message?: string;
  }): Promise<ApiResponse<{ lead: Lead }>> {
    return apiClient.post('/leads/create', data);
  }
};

export default leadsApi;


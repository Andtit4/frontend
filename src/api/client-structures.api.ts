import { apiClient, type ApiResponse } from './client';

export interface RecurringIssue {
  title: string;
  description: string;
  category?: string;
  resolution?: string;
  frequency?: number;
}

export interface ClientStructure {
  _id: string;
  assistant: string;
  name: string;
  industry?: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: string;
  networkProvider?: string;
  serviceType?: string;
  contractNumber?: string;
  recurringIssues: RecurringIssue[];
  totalTickets: number;
  resolvedTickets: number;
  averageResolutionTime?: number;
  notes?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const clientStructuresApi = {
  async create(assistantId: string, data: any): Promise<ApiResponse<{ structure: ClientStructure }>> {
    return apiClient.post('/client-structures', { assistantId, ...data });
  },

  async getAll(assistantId: string, params?: any): Promise<ApiResponse<{ structures: ClientStructure[]; pagination: any }>> {
    return apiClient.get(`/client-structures/${assistantId}`, { params });
  },

  async getById(id: string): Promise<ApiResponse<{ structure: ClientStructure }>> {
    return apiClient.get(`/client-structures/detail/${id}`);
  },

  async update(id: string, data: any): Promise<ApiResponse<{ structure: ClientStructure }>> {
    return apiClient.put(`/client-structures/${id}`, data);
  },

  async delete(id: string): Promise<ApiResponse<{ structure: ClientStructure }>> {
    return apiClient.delete(`/client-structures/${id}`);
  },

  async addIssue(id: string, issue: Partial<RecurringIssue>): Promise<ApiResponse<{ structure: ClientStructure }>> {
    return apiClient.post(`/client-structures/${id}/issues`, issue);
  },

  async updateIssue(id: string, issueIndex: number, issue: Partial<RecurringIssue>): Promise<ApiResponse<{ structure: ClientStructure }>> {
    return apiClient.put(`/client-structures/${id}/issues/${issueIndex}`, issue);
  },

  async deleteIssue(id: string, issueIndex: number): Promise<ApiResponse<any>> {
    return apiClient.delete(`/client-structures/${id}/issues/${issueIndex}`);
  },

  async getStats(assistantId: string): Promise<ApiResponse<any>> {
    return apiClient.get(`/client-structures/${assistantId}/stats`);
  }
};












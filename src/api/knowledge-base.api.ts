import { apiClient, type ApiResponse } from './client';

export enum QuestionType {
  TEXT = 'text',
  CHOICE = 'choice',
  YES_NO = 'yes_no',
  NUMBER = 'number',
  DATE = 'date'
}

export interface QuestionOption {
  value: string;
  label: string;
}

export interface KnowledgeBaseItem {
  _id: string;
  assistant: string;
  category: string;
  question: string;
  type: QuestionType;
  options?: QuestionOption[];
  placeholder?: string;
  isRequired: boolean;
  order: number;
  validationRegex?: string;
  errorMessage?: string;
  aiInstructions?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const knowledgeBaseApi = {
  async create(assistantId: string, data: any): Promise<ApiResponse<{ knowledge: KnowledgeBaseItem }>> {
    return apiClient.post('/knowledge-base', { assistantId, ...data });
  },

  async getAll(assistantId: string, params?: any): Promise<ApiResponse<{ items: KnowledgeBaseItem[] }>> {
    return apiClient.get(`/knowledge-base/${assistantId}`, { params });
  },

  async getById(id: string): Promise<ApiResponse<{ knowledge: KnowledgeBaseItem }>> {
    return apiClient.get(`/knowledge-base/detail/${id}`);
  },

  async update(id: string, data: any): Promise<ApiResponse<{ knowledge: KnowledgeBaseItem }>> {
    return apiClient.put(`/knowledge-base/${id}`, data);
  },

  async delete(id: string): Promise<ApiResponse<{ knowledge: KnowledgeBaseItem }>> {
    return apiClient.delete(`/knowledge-base/${id}`);
  },

  async getCategories(assistantId: string): Promise<ApiResponse<{ categories: string[] }>> {
    return apiClient.get(`/knowledge-base/${assistantId}/categories`);
  }
};












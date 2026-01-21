import { apiClient } from './client';
import type { ApiResponse } from './client';
import { API_ENDPOINTS } from '@/config/api';


export enum AssistantDomain {
  CUSTOMER_SUPPORT = 'customer-support',
  SALES = 'sales',
  TECHNICAL = 'technical',
  EDUCATION = 'education',
}

export enum SupportedLanguage {
  FRENCH = 'fr',
  ENGLISH = 'en',
}


export interface QuickQuestion {
  question: string;
  answer: string;
}


export interface AssistantConfig {
  welcomeMessage: string;
  primaryColor: string;
  secondaryColor?: string;
  fontSize?: string;
  position?: 'bottom-right' | 'bottom-left';
  avatarUrl?: string;
  placeholderText?: string;
  knowledgeBase: string[];
  supportedLanguages?: SupportedLanguage[];
  quickQuestions?: QuickQuestion[];
  structuredData?: Record<string, any>;
}


export interface Assistant {
  _id: string;
  name: string;
  description?: string;
  domain: AssistantDomain;
  company: string;
  config: AssistantConfig;
  profileImage?: string;
  isActive: boolean;
  isPublished: boolean;
  totalConversations: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}


export interface CreateAssistantData {
  name: string;
  description?: string;
  domain: AssistantDomain;
  config?: Partial<AssistantConfig>;
}

export interface UpdateAssistantData {
  name?: string;
  description?: string;
  domain?: AssistantDomain;
  isPublished?: boolean;
  config?: Partial<AssistantConfig>;
}

export const assistantsApi = {

  async getAll(): Promise<ApiResponse<{ assistants: Assistant[]; count: number }>> {
    return apiClient.get<{ assistants: Assistant[]; count: number }>(
      API_ENDPOINTS.assistants.list
    );
  },

  async getAssistant(id: string): Promise<ApiResponse<{ assistant: Assistant }>> {
    return apiClient.get<{ assistant: Assistant }>(`${API_ENDPOINTS.assistants.list}/${id}`);
  },

  async create(data: CreateAssistantData): Promise<ApiResponse<{ assistant: Assistant }>> {
    return apiClient.post<{ assistant: Assistant }>(
      API_ENDPOINTS.assistants.create,
      data
    );
  },

  async getById(id: string): Promise<ApiResponse<{ assistant: Assistant }>> {
    return apiClient.get<{ assistant: Assistant }>(
      API_ENDPOINTS.assistants.get(id)
    );
  },

  async update(
    id: string,
    data: UpdateAssistantData  

  ): Promise<ApiResponse<{ assistant: Assistant }>> {
    return apiClient.put<{ assistant: Assistant }>(
      API_ENDPOINTS.assistants.update(id),
      data
    );
  },

  async delete(id: string): Promise<ApiResponse<null>> {
    return apiClient.delete<null>(API_ENDPOINTS.assistants.delete(id));
  },

  async getEmbedCode(id: string): Promise<ApiResponse<{ embedCode: string }>> {
    return apiClient.get<{ embedCode: string }>(
      API_ENDPOINTS.assistants.embed(id)
    );
  },

  async uploadProfileImage(id: string, file: File): Promise<ApiResponse<{ assistant: Assistant }>> {
    const formData = new FormData();
    formData.append('file', file);

    return apiClient.post<{ assistant: Assistant }>(
      `/assistants/${id}/profile-image`,
      formData
    );
  },

  async deleteProfileImage(id: string): Promise<ApiResponse<{ assistant: Assistant }>> {
    return apiClient.delete<{ assistant: Assistant }>(
      `/assistants/${id}/profile-image`
    );
  },

  async translateQuestions(
    id: string,
    questions: QuickQuestion[],
    targetLanguage: 'fr' | 'en'
  ): Promise<ApiResponse<{ questions: QuickQuestion[] }>> {
    return apiClient.post<{ questions: QuickQuestion[] }>(
      `/assistants/${id}/translate-questions`,
      { questions, targetLanguage }
    );
  },
};

export default assistantsApi;


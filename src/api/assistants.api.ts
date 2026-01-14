import { apiClient } from './client';
import type { ApiResponse } from './client';
import { API_ENDPOINTS } from '@/config/api';

/**
 * Domaines d'assistant
 */
export enum AssistantDomain {
  CUSTOMER_SUPPORT = 'customer-support',
  SALES = 'sales',
  TECHNICAL = 'technical',
  EDUCATION = 'education',
}

/**
 * Langues supportées
 */
export enum SupportedLanguage {
  FRENCH = 'fr',
  ENGLISH = 'en',
}

/**
 * Question rapide avec réponse
 */
export interface QuickQuestion {
  question: string;
  answer: string;
}

/**
 * Configuration de l'assistant
 */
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
  structuredData?: any;
}

/**
 * Interface Assistant
 */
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

/**
 * Données pour créer un assistant
 */
export interface CreateAssistantData {
  name: string;
  description?: string;
  domain: AssistantDomain;
  config?: Partial<AssistantConfig>;
}

/**
 * Données pour mettre à jour un assistant
 */
export interface UpdateAssistantData {
  name?: string;
  description?: string;
  domain?: AssistantDomain;
  isPublished?: boolean;
  config?: Partial<AssistantConfig>;
}

/**
 * API des assistants
 */
export const assistantsApi = {
  /**
   * Récupérer tous les assistants
   */
  async getAll(): Promise<ApiResponse<{ assistants: Assistant[]; count: number }>> {
    return apiClient.get<{ assistants: Assistant[]; count: number }>(
      API_ENDPOINTS.assistants.list
    );
  },

  /**
   * Récupérer un assistant par ID
   */
  async getAssistant(id: string): Promise<ApiResponse<{ assistant: Assistant }>> {
    return apiClient.get<{ assistant: Assistant }>(`${API_ENDPOINTS.assistants.list}/${id}`);
  },

  /**
   * Créer un nouvel assistant
   */
  async create(data: CreateAssistantData): Promise<ApiResponse<{ assistant: Assistant }>> {
    return apiClient.post<{ assistant: Assistant }>(
      API_ENDPOINTS.assistants.create,
      data
    );
  },

  /**
   * Récupérer un assistant par ID
   */
  async getById(id: string): Promise<ApiResponse<{ assistant: Assistant }>> {
    return apiClient.get<{ assistant: Assistant }>(
      API_ENDPOINTS.assistants.get(id)
    );
  },

  /**
   * Mettre à jour un assistant
   */
  async update(
    id: string,
    data: UpdateAssistantData
  ): Promise<ApiResponse<{ assistant: Assistant }>> {
    return apiClient.put<{ assistant: Assistant }>(
      API_ENDPOINTS.assistants.update(id),
      data
    );
  },

  /**
   * Supprimer un assistant
   */
  async delete(id: string): Promise<ApiResponse<null>> {
    return apiClient.delete<null>(API_ENDPOINTS.assistants.delete(id));
  },

  /**
   * Obtenir le code embed d'un assistant
   */
  async getEmbedCode(id: string): Promise<ApiResponse<{ embedCode: string }>> {
    return apiClient.get<{ embedCode: string }>(
      API_ENDPOINTS.assistants.embed(id)
    );
  },

  /**
   * Uploader une image de profil pour un assistant
   */
  async uploadProfileImage(id: string, file: File): Promise<ApiResponse<{ assistant: Assistant }>> {
    const formData = new FormData();
    formData.append('file', file);

    // Ne pas définir Content-Type manuellement pour FormData
    // Axios le fait automatiquement et ajoute le boundary nécessaire
    return apiClient.post<{ assistant: Assistant }>(
      `/assistants/${id}/profile-image`,
      formData
    );
  },

  /**
   * Supprimer l'image de profil d'un assistant
   */
  async deleteProfileImage(id: string): Promise<ApiResponse<{ assistant: Assistant }>> {
    return apiClient.delete<{ assistant: Assistant }>(
      `/assistants/${id}/profile-image`
    );
  },

  /**
   * Traduire les questions rapides
   */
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


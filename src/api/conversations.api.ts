import apiClient from './client';

/**
 * Interface pour un message de conversation
 */
export interface ConversationMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  tokensUsed?: number;
}

/**
 * Interface pour une conversation
 */
export interface Conversation {
  _id: string;
  assistant: string | {
    _id: string;
    name: string;
    domain: string;
    config: {
      primaryColor?: string;
    };
  };
  company: string;
  sessionId: string;
  messages?: ConversationMessage[];
  userIp?: string;
  userAgent?: string;
  userCountry?: string;
  startedAt: Date;
  endedAt?: Date;
  totalMessages: number;
  totalTokensUsed: number;
  avgResponseTime?: number;
  satisfactionScore?: number;
  feedback?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Interface pour la pagination
 */
export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
}

/**
 * Interface pour les statistiques de conversation
 */
export interface ConversationStats {
  totalConversations: number;
  activeConversations: number;
  totalMessages: number;
  totalTokens: number;
  avgMessagesPerConv: number;
  avgTokensPerConv: number;
}

/**
 * API Conversations
 */
export const conversationsApi = {
  /**
   * Récupérer les conversations d'un assistant
   */
  async getAssistantConversations(
    assistantId: string,
    page = 1,
    limit = 20,
    includeInactive = false
  ): Promise<{ conversations: Conversation[]; pagination: Pagination }> {
    const response = await apiClient.get(
      `/conversations/assistant/${assistantId}?page=${page}&limit=${limit}&includeInactive=${includeInactive}`
    );
    return response.data.data;
  },

  /**
   * Récupérer une conversation par ID
   */
  async getConversationById(conversationId: string): Promise<Conversation> {
    const response = await apiClient.get(`/conversations/${conversationId}`);
    return response.data.data;
  },

  /**
   * Récupérer les statistiques des conversations
   */
  async getConversationStats(assistantId: string): Promise<ConversationStats> {
    const response = await apiClient.get(`/conversations/assistant/${assistantId}/stats`);
    return response.data.data;
  },

  /**
   * Rechercher dans les conversations
   */
  async searchConversations(
    assistantId: string,
    searchTerm: string,
    page = 1,
    limit = 20
  ): Promise<{ conversations: Conversation[]; pagination: Pagination }> {
    const response = await apiClient.get(
      `/conversations/assistant/${assistantId}/search?q=${encodeURIComponent(searchTerm)}&page=${page}&limit=${limit}`
    );
    return response.data.data;
  },

  /**
   * Marquer une conversation comme terminée
   */
  async endConversation(conversationId: string): Promise<Conversation> {
    const response = await apiClient.patch(`/conversations/${conversationId}/end`);
    return response.data.data;
  }
};

export default conversationsApi;














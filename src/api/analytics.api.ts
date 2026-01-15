import apiClient from './client';

/**
 * Interface pour les statistiques d'un assistant
 */
export interface AssistantStats {
  overview: {
    totalConversations: number;
    activeConversations: number;
    totalMessages: number;
    totalUserMessages: number;
    totalTokens: number;
    avgMessagesPerConversation: number;
    avgTokensPerConversation: number;
    avgTokensPerMessage: number;
  };
  charts: {
    conversationsByDay: Array<{ date: string; count: number }>;
    messagesByDay: Array<{ date: string; count: number }>;
    tokensByDay: Array<{ date: string; count: number }>;
    conversationsByHour: number[];
  };
  topQuestions: Array<{ question: string; count: number }>;
  period: {
    startDate: string;
    endDate: string;
    days: number;
  };
}

/**
 * Interface pour les statistiques globales
 */
export interface UserStats {
  overview: {
    totalAssistants: number;
    totalConversations: number;
    totalMessages: number;
    totalTokens: number;
    avgConversationsPerAssistant: number;
  };
  assistants: Array<{
    assistantId: string;
    assistantName: string;
    conversations: number;
    messages: number;
    tokens: number;
  }>;
}

/**
 * API Analytics
 */
export const analyticsApi = {
  /**
   * Obtenir les statistiques d'un assistant
   */
  async getAssistantStats(assistantId: string, days = 30): Promise<AssistantStats> {
    const response = await apiClient.get(`/analytics/assistant/${assistantId}?days=${days}`);
    return response.data.data;
  },

  /**
   * Obtenir les statistiques globales de l'utilisateur
   */
  async getUserStats(): Promise<UserStats> {
    const response = await apiClient.get('/analytics/overview');
    return response.data.data;
  }
};

export default analyticsApi;














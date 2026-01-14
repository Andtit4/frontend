/**
 * Export centralisé de toutes les API
 */
export { apiClient } from './client';
export { authApi } from './auth.api';
export { assistantsApi } from './assistants.api';
export { analyticsApi } from './analytics.api';
export { conversationsApi } from './conversations.api';
export { userApi } from './user.api';
export { adminApi } from './admin.api';
export { productsApi } from './products.api';
export { leadsApi } from './leads.api';
export { uploadApi } from './upload.api';
export { ordersApi } from './orders.api';
export { clientStructuresApi } from './client-structures.api';
export { knowledgeBaseApi } from './knowledge-base.api';
export { ticketsApi } from './tickets.api';
export { documentsApi } from './documents.api';

export type { ApiResponse } from './client';
export type { User, RegisterData, LoginData, AuthResponse } from './auth.api';
export type {
  Assistant,
  AssistantConfig,
  CreateAssistantData,
  UpdateAssistantData,
  QuickQuestion,
} from './assistants.api';
export { AssistantDomain, SupportedLanguage } from './assistants.api';
export type { AssistantStats, UserStats } from './analytics.api';
export type { Conversation, ConversationMessage, Pagination, ConversationStats } from './conversations.api';
export type { Subscription, UpdateProfileData, ChangePasswordData } from './user.api';
export type {
  GlobalStats,
  UserWithDetails,
  UserDetails,
  CompanyWithStats,
  SubscriptionPlanModel
} from './admin.api';


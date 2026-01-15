import { apiClient, type ApiResponse } from './client';

export enum TicketStatus {
  OPEN = 'open',
  IN_PROGRESS = 'in_progress',
  WAITING_CLIENT = 'waiting_client',
  RESOLVED = 'resolved',
  CLOSED = 'closed'
}

export enum TicketPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent'
}

export interface TicketMessage {
  sender: 'client' | 'agent' | 'ai';
  content: string;
  timestamp: Date;
  isRead: boolean;
  agentName?: string;
}

export interface VerificationAnswer {
  question: string;
  answer: string;
}

export interface Ticket {
  _id: string;
  ticketNumber: string;
  assistant: any;
  conversation?: string;
  clientStructure?: any;
  clientName: string;
  clientPhone: string;
  clientEmail?: string;
  issueCategory: string;
  issueTitle: string;
  issueDescription: string;
  priority: TicketPriority;
  verificationAnswers: VerificationAnswer[];
  messages: TicketMessage[];
  lastMessageAt: Date;
  status: TicketStatus;
  assignedTo?: any;
  resolvedAt?: Date;
  closedAt?: Date;
  resolutionNotes?: string;
  tags?: string[];
  internalNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TicketStats {
  totalTickets: number;
  openTickets: number;
  inProgressTickets: number;
  resolvedTickets: number;
  closedTickets: number;
  avgResolutionTimeHours: number;
}

export const ticketsApi = {
  async create(data: any): Promise<ApiResponse<{ ticket: Ticket }>> {
    return apiClient.post('/tickets', data);
  },

  async getAll(params?: any): Promise<ApiResponse<{ tickets: Ticket[]; pagination: any }>> {
    return apiClient.get('/tickets', { params });
  },

  async getById(id: string): Promise<ApiResponse<{ ticket: Ticket }>> {
    return apiClient.get(`/tickets/${id}`);
  },

  async getByNumber(ticketNumber: string): Promise<ApiResponse<{ ticket: Ticket }>> {
    return apiClient.get(`/tickets/by-number/${ticketNumber}`);
  },

  async addMessage(id: string, sender: 'client' | 'agent' | 'ai', content: string, agentName?: string): Promise<ApiResponse<{ ticket: Ticket }>> {
    return apiClient.post(`/tickets/${id}/messages`, { sender, content, agentName });
  },

  async updateStatus(id: string, status: TicketStatus, resolutionNotes?: string): Promise<ApiResponse<{ ticket: Ticket }>> {
    return apiClient.put(`/tickets/${id}/status`, { status, resolutionNotes });
  },

  async assign(id: string, userId: string): Promise<ApiResponse<{ ticket: Ticket }>> {
    return apiClient.put(`/tickets/${id}/assign`, { userId });
  },

  async updateNotes(id: string, internalNotes: string): Promise<ApiResponse<{ ticket: Ticket }>> {
    return apiClient.put(`/tickets/${id}/notes`, { internalNotes });
  },

  async getStats(assistantId: string): Promise<ApiResponse<TicketStats>> {
    return apiClient.get(`/tickets/stats/${assistantId}`);
  }
};












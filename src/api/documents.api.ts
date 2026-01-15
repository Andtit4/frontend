import { apiClient, type ApiResponse } from './client';

export interface EducationDocument {
  _id: string;
  originalName: string;
  fileSize: number;
  mimeType: string;
  extractedText?: string;
  isProcessed: boolean;
  processingError?: string;
  createdAt: string;
  updatedAt: string;
}

export const documentsApi = {
  /**
   * Upload un document PDF pour un assistant Education
   */
  async uploadDocument(assistantId: string, file: File): Promise<ApiResponse<{ document: EducationDocument }>> {
    const formData = new FormData();
    formData.append('document', file);
    formData.append('assistantId', assistantId);

    // L'intercepteur dans client.ts gère automatiquement le Content-Type pour FormData
    return apiClient.post('/documents/upload', formData);
  },

  /**
   * Upload un fichier Excel pour la base de connaissances
   */
  async uploadExcelDocument(assistantId: string, file: File): Promise<ApiResponse<{ document: EducationDocument }>> {
    const formData = new FormData();
    formData.append('excel', file);
    formData.append('assistantId', assistantId);

    return apiClient.post('/documents/upload-excel', formData);
  },

  /**
   * Récupérer tous les documents d'un assistant
   */
  async getDocuments(assistantId: string): Promise<ApiResponse<{ documents: EducationDocument[] }>> {
    return apiClient.get(`/documents/assistant/${assistantId}`);
  },

  /**
   * Récupérer un document par ID
   */
  async getDocumentById(documentId: string): Promise<ApiResponse<{ document: EducationDocument }>> {
    return apiClient.get(`/documents/${documentId}`);
  },

  /**
   * Supprimer un document
   */
  async deleteDocument(documentId: string): Promise<ApiResponse<null>> {
    return apiClient.delete(`/documents/${documentId}`);
  }
};




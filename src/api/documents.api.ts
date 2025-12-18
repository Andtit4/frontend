import { apiClient, type ApiResponse } from './client';

export interface EducationDocument {
  _id: string;
  originalName: string;
  fileSize: number;
  mimeType: string;
  isProcessed: boolean;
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

    return apiClient.post('/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },

  /**
   * Récupérer tous les documents d'un assistant
   */
  async getDocuments(assistantId: string): Promise<ApiResponse<{ documents: EducationDocument[] }>> {
    return apiClient.get(`/documents/${assistantId}`);
  },

  /**
   * Supprimer un document
   */
  async deleteDocument(documentId: string): Promise<ApiResponse<null>> {
    return apiClient.delete(`/documents/${documentId}`);
  }
};




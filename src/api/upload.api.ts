import { apiClient } from './client';
import type { ApiResponse } from './client';

export interface UploadedFile {
  url: string;
  filename: string;
  originalName: string;
  size: number;
  mimetype: string;
}

export interface UploadDocumentResponse extends UploadedFile {
  extractedText: string | null;
  pages?: number;
  error?: string;
}

export const uploadApi = {
  /**
   * Upload une image
   */
  async uploadImage(file: File): Promise<ApiResponse<UploadedFile>> {
    const formData = new FormData();
    formData.append('file', file);

    return apiClient.post<UploadedFile>('/upload/image', formData);
  },

  /**
   * Upload plusieurs images
   */
  async uploadMultipleImages(files: File[]): Promise<ApiResponse<{ files: UploadedFile[] }>> {
    const formData = new FormData();
    console.log('Uploading files:', files);
    files.forEach((file, index) => {
      console.log(`Adding file ${index}:`, file.name, file.type, file.size);
      formData.append('files', file);
    });

    // Log FormData content
    console.log('FormData entries:');
    for (const pair of formData.entries()) {
      console.log(pair[0], pair[1]);
    }

    return apiClient.post<{ files: UploadedFile[] }>('/upload/images', formData);
  },

  /**
   * Upload un document PDF
   */
  async uploadDocument(file: File): Promise<ApiResponse<UploadDocumentResponse>> {
    const formData = new FormData();
    formData.append('document', file);

    return apiClient.post<UploadDocumentResponse>('/upload/document', formData);
  },

  /**
   * Supprimer un fichier
   */
  async deleteFile(type: 'images' | 'documents', filename: string): Promise<ApiResponse<null>> {
    return apiClient.delete<null>(`/upload/${type}/${filename}`);
  }
};

export default uploadApi;


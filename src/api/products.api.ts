import { apiClient } from './client';
import type { ApiResponse } from './client';

/**
 * Interface pour un produit
 */
export interface Product {
  _id: string;
  assistant: string;
  name: string;
  description?: string;
  price?: number;
  currency?: string;
  stock?: number;
  category?: string;
  sku?: string;
  images?: string[];
  metadata?: Record<string, any>;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Interface pour créer/modifier un produit
 */
export interface ProductFormData {
  name: string;
  description?: string;
  price?: number;
  currency?: string;
  stock?: number;
  category?: string;
  sku?: string;
  images?: string[];
  metadata?: Record<string, any>;
  isActive?: boolean;
}

/**
 * API client pour les produits
 */
export const productsApi = {
  /**
   * Liste des produits d'un assistant
   */
  async getProducts(assistantId: string, params?: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    isActive?: boolean;
  }): Promise<ApiResponse<{
    products: Product[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  }>> {
    return apiClient.get(`/products/${assistantId}`, { params });
  },

  /**
   * Créer un produit
   */
  async createProduct(assistantId: string, data: ProductFormData): Promise<ApiResponse<{ product: Product }>> {
    return apiClient.post(`/products/${assistantId}`, data);
  },

  /**
   * Modifier un produit
   */
  async updateProduct(productId: string, data: Partial<ProductFormData>): Promise<ApiResponse<{ product: Product }>> {
    return apiClient.put(`/products/${productId}`, data);
  },

  /**
   * Supprimer un produit
   */
  async deleteProduct(productId: string): Promise<ApiResponse<null>> {
    return apiClient.delete(`/products/${productId}`);
  },

  /**
   * Importer des produits depuis un fichier Excel
   */
  async importFromExcel(assistantId: string, file: File): Promise<ApiResponse<{
    imported: number;
    total: number;
    errors?: Array<{
      row: number;
      productName: string;
      error: string;
    }>;
    products: Product[];
  }>> {
    const formData = new FormData();
    formData.append('excel', file);

    return apiClient.post(`/products/${assistantId}/import-excel`, formData);
  }
};

export default productsApi;


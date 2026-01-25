import { apiClient, type ApiResponse } from './client';

export interface OrderProduct {
  productId: string;
  name: string;
  description?: string;
  price: number;
  currency: string;
  quantity: number;
  images?: string[];
  sku?: string;
}

export interface CustomerInfo {
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  whatsapp?: string;
}

export interface DeliveryAddress {
  street: string;
  city: string;
  postalCode?: string;
  country?: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  additionalInfo?: string;
}

export enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  PREPARING = 'preparing',
  READY = 'ready',
  DELIVERING = 'delivering',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled'
}

export enum DeliveryType {
  DELIVERY = 'delivery',
  PICKUP = 'pickup'
}

export interface DeliveryPerson {
  name: string;
  phone: string;
  token?: string;
  currentLocation?: {
    latitude: number;
    longitude: number;
    accuracy?: number;
    lastUpdate?: string;
  };
}

export interface Order {
  _id: string;
  assistant: string;
  conversation?: string;
  customer: CustomerInfo;
  products: OrderProduct[];
  deliveryType: DeliveryType;
  deliveryAddress?: DeliveryAddress;
  deliveryPerson?: DeliveryPerson;
  subtotal: number;
  deliveryFee: number;
  total: number;
  currency: string;
  status: OrderStatus;
  trackingToken: string;
  trackingUrl?: string;
  customerNotes?: string;
  internalNotes?: string;
  createdAt: string;
  updatedAt: string;
  confirmedAt?: string;
  deliveredAt?: string;
  cancelledAt?: string;
}

export interface DeliveryLocation {
  latitude: number;
  longitude: number;
  accuracy?: number;
  timestamp: string;
}

export interface DeliveryTracking {
  _id: string;
  order: string;
  currentLocation?: DeliveryLocation;
  locationHistory: Array<{
    location: DeliveryLocation;
    speed?: number;
    heading?: number;
  }>;
  deliveryPerson?: {
    name: string;
    phone?: string;
    vehicleType?: string;
  };
  estimatedDeliveryTime?: string;
  estimatedDistance?: number;
  isActive: boolean;
  startedAt?: string;
  completedAt?: string;
}

export interface CreateOrderPayload {
  assistantId: string;
  conversationId?: string;
  customer: CustomerInfo;
  products: Array<{
    productId: string;
    quantity: number;
  }>;
  deliveryType: DeliveryType;
  deliveryAddress?: DeliveryAddress;
  deliveryFee?: number;
  customerNotes?: string;
}

export interface OrdersFilter {
  status?: OrderStatus;
  deliveryType?: DeliveryType;
  page?: number;
  limit?: number;
}

export interface OrderStats {
  totalOrders: number;
  pendingOrders: number;
  confirmedOrders: number;
  deliveringOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  totalRevenue: number;
}

/**
 * Créer une nouvelle commande (public)
 */
export async function createOrder(payload: CreateOrderPayload): Promise<ApiResponse<{ order: Order }>> {
  return apiClient.post('/orders', payload);
}

/**
 * Récupérer toutes les commandes d'un assistant
 */
export async function getOrders(
  assistantId: string,
  filters?: OrdersFilter
): Promise<ApiResponse<{ orders: Order[]; pagination: any }>> {
  const params: any = {};
  if (filters?.status) params.status = filters.status;
  if (filters?.deliveryType) params.deliveryType = filters.deliveryType;
  if (filters?.page) params.page = filters.page;
  if (filters?.limit) params.limit = filters.limit;

  return apiClient.get(`/orders/assistant/${assistantId}`, { params });
}

/**
 * Récupérer une commande par son token (public)
 */
export async function getOrderByToken(token: string): Promise<ApiResponse<{ order: Order; tracking: DeliveryTracking | null }>> {
  return apiClient.get(`/orders/track/${token}`);
}

/**
 * Récupérer une commande par le token du livreur (public)
 */
export async function getOrderByDeliveryToken(token: string): Promise<ApiResponse<{ order: Order }>> {
  return apiClient.get(`/orders/delivery/${token}`);
}

/**
 * Récupérer une commande par ID
 */
export async function getOrderById(id: string): Promise<ApiResponse<{ order: Order; tracking: DeliveryTracking | null }>> {
  return apiClient.get(`/orders/${id}`);
}

/**
 * Mettre à jour le statut d'une commande
 */
export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
  internalNotes?: string
): Promise<ApiResponse<{ order: Order }>> {
  return apiClient.put(`/orders/${id}/status`, { status, internalNotes });
}

/**
 * Mettre à jour les informations du livreur
 */
export async function updateDeliveryPerson(
  orderId: string,
  name: string,
  phone: string
): Promise<ApiResponse<{ order: Order; deliveryUrl: string; message: string }>> {
  return apiClient.put(`/orders/${orderId}/delivery-person`, { name, phone });
}

/**
 * Mettre à jour la position du livreur (public, pour l'app livreur)
 */
export async function updateDeliveryLocation(
  deliveryToken: string,
  data: {
    latitude: number;
    longitude: number;
    accuracy?: number;
  }
): Promise<ApiResponse<{ message: string; currentLocation: DeliveryLocation }>> {
  return apiClient.put(`/orders/delivery/${deliveryToken}/location`, data);
}

/**
 * Récupérer les statistiques des commandes
 */
export async function getOrderStats(assistantId: string): Promise<ApiResponse<OrderStats>> {
  return apiClient.get(`/orders/assistant/${assistantId}/stats`);
}

export const ordersApi = {
  createOrder,
  getOrders,
  getOrderByToken,
  getOrderByDeliveryToken,
  getOrderById,
  updateOrderStatus,
  updateDeliveryPerson,
  updateDeliveryLocation,
  getOrderStats
};

export default ordersApi;












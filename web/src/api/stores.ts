import apiClient from './client';
import type { Store, CreateStoreDto, UpdateStoreDto, StoreStats, Product } from '../types';

export const storesApi = {
  getAll: async (): Promise<Store[]> => {
    const response = await apiClient.get<Store[]>('/stores');
    return response.data;
  },

  getById: async (id: string): Promise<Store> => {
    const response = await apiClient.get<Store>(`/stores/${id}`);
    return response.data;
  },

  getStats: async (id: string): Promise<StoreStats> => {
    const response = await apiClient.get<StoreStats>(`/stores/${id}/stats`);
    return response.data;
  },

  getProducts: async (id: string): Promise<Product[]> => {
    const response = await apiClient.get<Product[]>(`/stores/${id}/products`);
    return response.data;
  },

  create: async (data: CreateStoreDto): Promise<Store> => {
    const response = await apiClient.post<Store>('/stores', data);
    return response.data;
  },

  update: async (id: string, data: UpdateStoreDto): Promise<Store> => {
    const response = await apiClient.patch<Store>(`/stores/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/stores/${id}`);
  },
};

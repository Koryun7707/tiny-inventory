import apiClient from './client';
import type {
  SystemOverview,
  InventoryValueByStore,
  CategoryDistribution,
  LowStockProducts,
} from '../types';

export const statsApi = {
  getOverview: async (): Promise<SystemOverview> => {
    const response = await apiClient.get<SystemOverview>('/stats/overview');
    return response.data;
  },

  getInventoryValueByStore: async (): Promise<InventoryValueByStore> => {
    const response = await apiClient.get<InventoryValueByStore>('/stats/inventory-value');
    return response.data;
  },

  getCategoryDistribution: async (): Promise<CategoryDistribution> => {
    const response = await apiClient.get<CategoryDistribution>('/stats/categories');
    return response.data;
  },

  getLowStockProducts: async (): Promise<LowStockProducts> => {
    const response = await apiClient.get<LowStockProducts>('/stats/low-stock');
    return response.data;
  },
};

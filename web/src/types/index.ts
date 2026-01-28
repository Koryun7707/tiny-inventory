// Store types
export interface Store {
  id: string;
  name: string;
  address: string;
  phone: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateStoreDto {
  name: string;
  address: string;
  phone?: string;
  isActive?: boolean;
}

export interface UpdateStoreDto {
  name?: string;
  address?: string;
  phone?: string;
  isActive?: boolean;
}

export interface StoreStats {
  storeId: string;
  storeName: string;
  totalProducts: number;
  totalQuantity: number;
  totalInventoryValue: number;
  averagePrice: number;
  productsByCategory: { category: string; count: number; value: number }[];
  lowStockProducts: number;
  outOfStockProducts: number;
}

// Product types
export enum ProductCategory {
  ELECTRONICS = 'electronics',
  CLOTHING = 'clothing',
  FOOD = 'food',
  FURNITURE = 'furniture',
  TOYS = 'toys',
  OTHER = 'other',
}

export interface Product {
  id: string;
  name: string;
  description: string | null;
  category: ProductCategory;
  price: number;
  quantity: number;
  sku: string | null;
  isActive: boolean;
  storeId: string;
  store?: Store;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductDto {
  name: string;
  description?: string;
  category: ProductCategory;
  price: number;
  quantity: number;
  sku?: string;
  storeId: string;
  isActive?: boolean;
}

export interface UpdateProductDto {
  name?: string;
  description?: string;
  category?: ProductCategory;
  price?: number;
  quantity?: number;
  sku?: string;
  isActive?: boolean;
}

export interface ProductFilters {
  page?: number;
  limit?: number;
  category?: ProductCategory;
  storeId?: string;
  minPrice?: number;
  maxPrice?: number;
  minStock?: number;
  maxStock?: number;
  search?: string;
  lowStockOnly?: boolean;
  isActive?: boolean;
  sortBy?: 'name' | 'price' | 'quantity' | 'createdAt' | 'category';
  sortOrder?: 'ASC' | 'DESC';
}

// Pagination types
export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

// Stats types
export interface SystemOverview {
  totalStores: number;
  activeStores: number;
  totalProducts: number;
  activeProducts: number;
  totalInventoryValue: number;
  totalQuantity: number;
  averageProductsPerStore: number;
  lowStockProductsCount: number;
  outOfStockProductsCount: number;
}

export interface InventoryValueByStore {
  data: {
    storeId: string;
    storeName: string;
    totalValue: number;
    productCount: number;
    percentageOfTotal: number;
  }[];
  totalValue: number;
}

export interface CategoryDistribution {
  data: {
    category: string;
    productCount: number;
    totalQuantity: number;
    totalValue: number;
    averagePrice: number;
    percentageOfProducts: number;
  }[];
}

export interface LowStockProducts {
  data: {
    id: string;
    name: string;
    sku: string | null;
    quantity: number;
    storeName: string;
    storeId: string;
  }[];
  totalLowStock: number;
  totalOutOfStock: number;
}

// Auth types
export interface User {
  id: string;
  email: string;
  name: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  user: User;
}

// API Error type
export interface ApiError {
  statusCode: number;
  message: string | string[];
  error: string;
  timestamp: string;
  path: string;
}

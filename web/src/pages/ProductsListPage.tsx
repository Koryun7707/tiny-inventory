import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Package, Filter, X } from 'lucide-react';
import { productsApi } from '../api/products';
import { storesApi } from '../api/stores';
import { useAuth } from '../context/AuthContext';
import {
  Card,
  CardContent,
  Button,
  Input,
  Select,
  LoadingPage,
  ErrorMessage,
  EmptyState,
  Badge,
  Pagination,
} from '../components/ui';
import {
  formatCurrency,
  getCategoryLabel,
  getCategoryColor,
  getStockStatus,
} from '../utils/formatters';
import type { ProductFilters, ProductCategory } from '../types';

const categoryOptions = [
  { value: '', label: 'All Categories' },
  { value: 'electronics', label: 'Electronics' },
  { value: 'clothing', label: 'Clothing' },
  { value: 'food', label: 'Food' },
  { value: 'furniture', label: 'Furniture' },
  { value: 'toys', label: 'Toys' },
  { value: 'other', label: 'Other' },
];

const sortOptions = [
  { value: 'createdAt:DESC', label: 'Newest First' },
  { value: 'createdAt:ASC', label: 'Oldest First' },
  { value: 'name:ASC', label: 'Name (A-Z)' },
  { value: 'name:DESC', label: 'Name (Z-A)' },
  { value: 'price:ASC', label: 'Price (Low to High)' },
  { value: 'price:DESC', label: 'Price (High to Low)' },
  { value: 'quantity:ASC', label: 'Stock (Low to High)' },
  { value: 'quantity:DESC', label: 'Stock (High to Low)' },
];

export function ProductsListPage() {
  const { isAuthenticated } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState<ProductFilters>({
    page: parseInt(searchParams.get('page') || '1'),
    limit: 10,
    category: (searchParams.get('category') as ProductCategory) || undefined,
    storeId: searchParams.get('storeId') || undefined,
    search: searchParams.get('search') || undefined,
    minPrice: searchParams.get('minPrice') ? parseFloat(searchParams.get('minPrice')!) : undefined,
    maxPrice: searchParams.get('maxPrice') ? parseFloat(searchParams.get('maxPrice')!) : undefined,
    lowStockOnly: searchParams.get('lowStockOnly') === 'true',
    sortBy: (searchParams.get('sortBy') as ProductFilters['sortBy']) || 'createdAt',
    sortOrder: (searchParams.get('sortOrder') as 'ASC' | 'DESC') || 'DESC',
  });

  const { data: stores } = useQuery({
    queryKey: ['stores'],
    queryFn: storesApi.getAll,
  });

  const {
    data: productsData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['products', filters],
    queryFn: () => productsApi.getAll(filters),
  });

  const updateFilters = (newFilters: Partial<ProductFilters>) => {
    const updated = { ...filters, ...newFilters, page: newFilters.page || 1 };
    setFilters(updated);

    // Update URL params
    const params = new URLSearchParams();
    Object.entries(updated).forEach(([key, value]) => {
      if (value !== undefined && value !== '' && value !== false) {
        params.set(key, String(value));
      }
    });
    setSearchParams(params);
  };

  const clearFilters = () => {
    const defaultFilters: ProductFilters = {
      page: 1,
      limit: 10,
      sortBy: 'createdAt',
      sortOrder: 'DESC',
    };
    setFilters(defaultFilters);
    setSearchParams({});
  };

  const handleSortChange = (value: string) => {
    const [sortBy, sortOrder] = value.split(':') as [ProductFilters['sortBy'], 'ASC' | 'DESC'];
    updateFilters({ sortBy, sortOrder });
  };

  const storeOptions = [
    { value: '', label: 'All Stores' },
    ...(stores?.map((s) => ({ value: s.id, label: s.name })) || []),
  ];

  const hasActiveFilters =
    filters.category ||
    filters.storeId ||
    filters.search ||
    filters.minPrice !== undefined ||
    filters.maxPrice !== undefined ||
    filters.lowStockOnly;

  if (isLoading) {
    return <LoadingPage />;
  }

  if (error) {
    return <ErrorMessage message="Failed to load products" onRetry={() => refetch()} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-gray-500">
            {productsData?.meta.totalItems || 0} products total
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="h-4 w-4 mr-2" />
            Filters
            {hasActiveFilters && (
              <span className="ml-2 bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">
                Active
              </span>
            )}
          </Button>
          {isAuthenticated && (
            <Link to="/products/new">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Product
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Input
                placeholder="Search products..."
                value={filters.search || ''}
                onChange={(e) => updateFilters({ search: e.target.value || undefined })}
              />
              <Select
                options={categoryOptions}
                value={filters.category || ''}
                onChange={(e) =>
                  updateFilters({
                    category: e.target.value as ProductCategory || undefined,
                  })
                }
              />
              <Select
                options={storeOptions}
                value={filters.storeId || ''}
                onChange={(e) =>
                  updateFilters({ storeId: e.target.value || undefined })
                }
              />
              <Select
                options={sortOptions}
                value={`${filters.sortBy}:${filters.sortOrder}`}
                onChange={(e) => handleSortChange(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
              <Input
                type="number"
                placeholder="Min Price"
                value={filters.minPrice || ''}
                onChange={(e) =>
                  updateFilters({
                    minPrice: e.target.value ? parseFloat(e.target.value) : undefined,
                  })
                }
              />
              <Input
                type="number"
                placeholder="Max Price"
                value={filters.maxPrice || ''}
                onChange={(e) =>
                  updateFilters({
                    maxPrice: e.target.value ? parseFloat(e.target.value) : undefined,
                  })
                }
              />
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="lowStockOnly"
                  checked={filters.lowStockOnly || false}
                  onChange={(e) => updateFilters({ lowStockOnly: e.target.checked })}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="lowStockOnly" className="ml-2 text-sm text-gray-700">
                  Low stock only
                </label>
              </div>
              {hasActiveFilters && (
                <Button variant="ghost" onClick={clearFilters}>
                  <X className="h-4 w-4 mr-1" />
                  Clear filters
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Products Table */}
      {!productsData?.data || productsData.data.length === 0 ? (
        <EmptyState
          title="No products found"
          description={
            hasActiveFilters
              ? 'Try adjusting your filters'
              : 'Get started by adding your first product'
          }
          icon={<Package className="h-12 w-12" />}
          action={
            hasActiveFilters ? (
              <Button variant="secondary" onClick={clearFilters}>
                Clear Filters
              </Button>
            ) : (
              isAuthenticated && (
                <Link to="/products/new">
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Product
                  </Button>
                </Link>
              )
            )
          }
        />
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Product
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Store
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Stock
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {productsData.data.map((product) => {
                  const stockStatus = getStockStatus(product.quantity);
                  return (
                    <tr key={product.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <Link
                            to={`/products/${product.id}`}
                            className="font-medium text-gray-900 hover:text-blue-600"
                          >
                            {product.name}
                          </Link>
                          {product.sku && (
                            <p className="text-xs text-gray-500">{product.sku}</p>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge className={getCategoryColor(product.category)}>
                          {getCategoryLabel(product.category)}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {product.store && (
                          <Link
                            to={`/stores/${product.store.id}`}
                            className="text-sm text-gray-600 hover:text-blue-600"
                          >
                            {product.store.name}
                          </Link>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                        {formatCurrency(product.price)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge className={stockStatus.color}>
                          {product.quantity} ({stockStatus.label})
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex justify-end gap-2">
                          <Link to={`/products/${product.id}`}>
                            <Button variant="ghost" size="sm">
                              View
                            </Button>
                          </Link>
                          {isAuthenticated && (
                            <Link to={`/products/${product.id}/edit`}>
                              <Button variant="ghost" size="sm">
                                Edit
                              </Button>
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {productsData.meta.totalPages > 1 && (
            <Pagination
              meta={productsData.meta}
              onPageChange={(page) => updateFilters({ page })}
            />
          )}
        </Card>
      )}
    </div>
  );
}

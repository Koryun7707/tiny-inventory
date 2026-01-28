import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Store,
  MapPin,
  Phone,
  Edit,
  Trash2,
  Plus,
  Package,
  ArrowLeft,
} from 'lucide-react';
import { storesApi } from '../api/stores';
import { useAuth } from '../context/AuthContext';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  LoadingPage,
  ErrorMessage,
  EmptyState,
  Badge,
  Modal,
} from '../components/ui';
import {
  formatCurrency,
  formatNumber,
  formatDate,
  getCategoryLabel,
  getCategoryColor,
  getStockStatus,
} from '../utils/formatters';
import { useState } from 'react';

export function StoreDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const {
    data: store,
    isLoading: storeLoading,
    error: storeError,
    refetch: refetchStore,
  } = useQuery({
    queryKey: ['stores', id],
    queryFn: () => storesApi.getById(id!),
    enabled: !!id,
  });

  const {
    data: stats,
    isLoading: statsLoading,
  } = useQuery({
    queryKey: ['stores', id, 'stats'],
    queryFn: () => storesApi.getStats(id!),
    enabled: !!id,
  });

  const {
    data: products,
    isLoading: productsLoading,
  } = useQuery({
    queryKey: ['stores', id, 'products'],
    queryFn: () => storesApi.getProducts(id!),
    enabled: !!id,
  });

  const deleteMutation = useMutation({
    mutationFn: () => storesApi.delete(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stores'] });
      navigate('/stores');
    },
  });

  const isLoading = storeLoading || statsLoading || productsLoading;

  if (isLoading) {
    return <LoadingPage />;
  }

  if (storeError || !store) {
    return <ErrorMessage message="Failed to load store" onRetry={() => refetchStore()} />;
  }

  const handleDelete = () => {
    deleteMutation.mutate();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/stores">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </Button>
        </Link>
      </div>

      <div className="flex justify-between items-start">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-100 rounded-lg">
            <Store className="h-8 w-8 text-blue-600" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-gray-900">{store.name}</h1>
              <Badge variant={store.isActive ? 'success' : 'default'}>
                {store.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </div>
            <div className="flex items-center gap-4 mt-1 text-gray-500">
              <span className="flex items-center">
                <MapPin className="h-4 w-4 mr-1" />
                {store.address}
              </span>
              {store.phone && (
                <span className="flex items-center">
                  <Phone className="h-4 w-4 mr-1" />
                  {store.phone}
                </span>
              )}
            </div>
          </div>
        </div>
        {isAuthenticated && (
          <div className="flex gap-2">
            <Link to={`/stores/${id}/edit`}>
              <Button variant="secondary">
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
            </Link>
            <Button variant="danger" onClick={() => setShowDeleteModal(true)}>
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </Button>
          </div>
        )}
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-gray-500">Total Products</p>
              <p className="text-2xl font-semibold text-gray-900">
                {formatNumber(stats.totalProducts)}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-gray-500">Total Quantity</p>
              <p className="text-2xl font-semibold text-gray-900">
                {formatNumber(stats.totalQuantity)}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-gray-500">Inventory Value</p>
              <p className="text-2xl font-semibold text-gray-900">
                {formatCurrency(stats.totalInventoryValue)}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-gray-500">Low Stock Items</p>
              <p className="text-2xl font-semibold text-gray-900">
                {stats.lowStockProducts + stats.outOfStockProducts}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Category Breakdown */}
      {stats && stats.productsByCategory.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Products by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              {stats.productsByCategory.map((cat) => (
                <div
                  key={cat.category}
                  className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg"
                >
                  <Badge className={getCategoryColor(cat.category)}>
                    {getCategoryLabel(cat.category)}
                  </Badge>
                  <span className="text-sm text-gray-600">
                    {cat.count} products
                  </span>
                  <span className="text-sm font-medium text-gray-900">
                    {formatCurrency(cat.value)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Products List */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Products</CardTitle>
          {isAuthenticated && (
            <Link to={`/products/new?storeId=${id}`}>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-1" />
                Add Product
              </Button>
            </Link>
          )}
        </CardHeader>
        <CardContent>
          {!products || products.length === 0 ? (
            <EmptyState
              title="No products yet"
              description="Add products to this store"
              icon={<Package className="h-12 w-12" />}
              action={
                isAuthenticated && (
                  <Link to={`/products/new?storeId=${id}`}>
                    <Button size="sm">
                      <Plus className="h-4 w-4 mr-1" />
                      Add Product
                    </Button>
                  </Link>
                )
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Product
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Category
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Price
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Stock
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {products.map((product) => {
                    const stockStatus = getStockStatus(product.quantity);
                    return (
                      <tr key={product.id}>
                        <td className="px-4 py-3">
                          <Link
                            to={`/products/${product.id}`}
                            className="font-medium text-gray-900 hover:text-blue-600"
                          >
                            {product.name}
                          </Link>
                          {product.sku && (
                            <p className="text-xs text-gray-500">{product.sku}</p>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <Badge className={getCategoryColor(product.category)}>
                            {getCategoryLabel(product.category)}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-gray-900">
                          {formatCurrency(product.price)}
                        </td>
                        <td className="px-4 py-3">
                          <Badge className={stockStatus.color}>
                            {product.quantity} ({stockStatus.label})
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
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
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Store"
      >
        <p className="text-gray-600">
          Are you sure you want to delete <strong>{store.name}</strong>? This will
          also delete all products in this store. This action cannot be undone.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={handleDelete}
            isLoading={deleteMutation.isPending}
          >
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}

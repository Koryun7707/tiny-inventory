import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  Store,
  Package,
  DollarSign,
  AlertTriangle,
  TrendingUp,
  ArrowRight,
} from 'lucide-react';
import { statsApi } from '../api/stats';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  LoadingPage,
  ErrorMessage,
  Badge,
} from '../components/ui';
import { formatCurrency, formatNumber, getCategoryLabel } from '../utils/formatters';

export function DashboardPage() {
  const { data: overview, isLoading: overviewLoading, error: overviewError, refetch: refetchOverview } = useQuery({
    queryKey: ['stats', 'overview'],
    queryFn: statsApi.getOverview,
  });

  const { data: inventoryValue, isLoading: inventoryLoading } = useQuery({
    queryKey: ['stats', 'inventory-value'],
    queryFn: statsApi.getInventoryValueByStore,
  });

  const { data: categories, isLoading: categoriesLoading } = useQuery({
    queryKey: ['stats', 'categories'],
    queryFn: statsApi.getCategoryDistribution,
  });

  const { data: lowStock, isLoading: lowStockLoading } = useQuery({
    queryKey: ['stats', 'low-stock'],
    queryFn: statsApi.getLowStockProducts,
  });

  const isLoading = overviewLoading || inventoryLoading || categoriesLoading || lowStockLoading;

  if (isLoading) {
    return <LoadingPage />;
  }

  if (overviewError) {
    return <ErrorMessage message="Failed to load dashboard data" onRetry={() => refetchOverview()} />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500">Overview of your inventory system</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Store className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-500">Total Stores</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {overview?.totalStores || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <Package className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-500">Total Products</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {overview?.totalProducts || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-500">Inventory Value</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {formatCurrency(overview?.totalInventoryValue || 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-500">Low Stock Alerts</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {(overview?.lowStockProductsCount || 0) +
                    (overview?.outOfStockProductsCount || 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Stores by Value */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-gray-400" />
              Top Stores by Inventory Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {inventoryValue?.data.slice(0, 5).map((store, index) => (
                <div key={store.storeId} className="flex items-center">
                  <span className="text-sm font-medium text-gray-500 w-6">
                    {index + 1}.
                  </span>
                  <div className="flex-1 ml-2">
                    <Link
                      to={`/stores/${store.storeId}`}
                      className="text-sm font-medium text-gray-900 hover:text-blue-600"
                    >
                      {store.storeName}
                    </Link>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${store.percentageOfTotal}%` }}
                      />
                    </div>
                  </div>
                  <span className="ml-4 text-sm font-medium text-gray-900">
                    {formatCurrency(store.totalValue)}
                  </span>
                </div>
              ))}
            </div>
            <Link
              to="/stores"
              className="mt-4 inline-flex items-center text-sm text-blue-600 hover:text-blue-700"
            >
              View all stores
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </CardContent>
        </Card>

        {/* Category Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5 text-gray-400" />
              Products by Category
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {categories?.data.map((cat) => (
                <div key={cat.category} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Badge>{getCategoryLabel(cat.category)}</Badge>
                    <span className="ml-3 text-sm text-gray-600">
                      {cat.productCount} products
                    </span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">
                    {formatCurrency(cat.totalValue)}
                  </span>
                </div>
              ))}
            </div>
            <Link
              to="/products"
              className="mt-4 inline-flex items-center text-sm text-blue-600 hover:text-blue-700"
            >
              View all products
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Low Stock Alerts */}
      {lowStock && (lowStock.totalLowStock > 0 || lowStock.totalOutOfStock > 0) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
              Low Stock Alerts
              <Badge variant="warning" className="ml-2">
                {lowStock.totalLowStock + lowStock.totalOutOfStock} items
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Product
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      SKU
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Store
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Stock
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {lowStock.data.slice(0, 10).map((product) => (
                    <tr key={product.id}>
                      <td className="px-4 py-3">
                        <Link
                          to={`/products/${product.id}`}
                          className="text-sm font-medium text-gray-900 hover:text-blue-600"
                        >
                          {product.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {product.sku || '-'}
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          to={`/stores/${product.storeId}`}
                          className="text-sm text-gray-600 hover:text-blue-600"
                        >
                          {product.storeName}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={product.quantity === 0 ? 'error' : 'warning'}>
                          {product.quantity === 0 ? 'Out of Stock' : `${product.quantity} left`}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Store, MapPin, Phone, Eye, Edit, Trash2 } from 'lucide-react';
import { storesApi } from '../api/stores';
import { useAuth } from '../context/AuthContext';
import {
  Card,
  CardContent,
  Button,
  LoadingPage,
  ErrorMessage,
  EmptyState,
  Badge,
} from '../components/ui';
import { formatDate } from '../utils/formatters';

export function StoresListPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const {
    data: stores,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['stores'],
    queryFn: storesApi.getAll,
  });

  if (isLoading) {
    return <LoadingPage />;
  }

  if (error) {
    return <ErrorMessage message="Failed to load stores" onRetry={() => refetch()} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Stores</h1>
          <p className="text-gray-500">Manage your store locations</p>
        </div>
        {isAuthenticated && (
          <Link to="/stores/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Store
            </Button>
          </Link>
        )}
      </div>

      {!stores || stores.length === 0 ? (
        <EmptyState
          title="No stores yet"
          description="Get started by creating your first store"
          icon={<Store className="h-12 w-12" />}
          action={
            isAuthenticated && (
              <Link to="/stores/new">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Store
                </Button>
              </Link>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stores.map((store) => (
            <Card key={store.id} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Store className="h-6 w-6 text-blue-600" />
                    </div>
                    <div className="ml-3">
                      <Link
                        to={`/stores/${store.id}`}
                        className="text-lg font-semibold text-gray-900 hover:text-blue-600"
                      >
                        {store.name}
                      </Link>
                      <Badge
                        variant={store.isActive ? 'success' : 'default'}
                        className="ml-2"
                      >
                        {store.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  <div className="flex items-center text-sm text-gray-500">
                    <MapPin className="h-4 w-4 mr-2 flex-shrink-0" />
                    <span className="truncate">{store.address}</span>
                  </div>
                  {store.phone && (
                    <div className="flex items-center text-sm text-gray-500">
                      <Phone className="h-4 w-4 mr-2 flex-shrink-0" />
                      <span>{store.phone}</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-gray-100">
                  <p className="text-xs text-gray-400">
                    Created {formatDate(store.createdAt)}
                  </p>
                </div>

                <div className="mt-4 flex gap-2">
                  <Link to={`/stores/${store.id}`} className="flex-1">
                    <Button variant="secondary" size="sm" className="w-full">
                      <Eye className="h-4 w-4 mr-1" />
                      View
                    </Button>
                  </Link>
                  {isAuthenticated && (
                    <Link to={`/stores/${store.id}/edit`}>
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </Link>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

import { useState, useEffect, FormEvent } from 'react';
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { productsApi } from '../api/products';
import { storesApi } from '../api/stores';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  Input,
  Select,
  Alert,
  LoadingPage,
} from '../components/ui';
import { AxiosError } from 'axios';
import type { ApiError, CreateProductDto, ProductCategory } from '../types';

const categoryOptions = [
  { value: 'electronics', label: 'Electronics' },
  { value: 'clothing', label: 'Clothing' },
  { value: 'food', label: 'Food' },
  { value: 'furniture', label: 'Furniture' },
  { value: 'toys', label: 'Toys' },
  { value: 'other', label: 'Other' },
];

export function ProductFormPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEdit = !!id;

  const preselectedStoreId = searchParams.get('storeId');

  const [formData, setFormData] = useState<CreateProductDto>({
    name: '',
    description: '',
    category: 'other' as ProductCategory,
    price: 0,
    quantity: 0,
    sku: '',
    storeId: preselectedStoreId || '',
    isActive: true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');

  const { data: product, isLoading: productLoading } = useQuery({
    queryKey: ['products', id],
    queryFn: () => productsApi.getById(id!),
    enabled: isEdit,
  });

  const { data: stores, isLoading: storesLoading } = useQuery({
    queryKey: ['stores'],
    queryFn: storesApi.getAll,
  });

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name,
        description: product.description || '',
        category: product.category,
        price: product.price,
        quantity: product.quantity,
        sku: product.sku || '',
        storeId: product.storeId,
        isActive: product.isActive,
      });
    }
  }, [product]);

  const createMutation = useMutation({
    mutationFn: productsApi.create,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['stores'] });
      navigate(`/products/${data.id}`);
    },
    onError: (error: AxiosError<ApiError>) => {
      const message = error.response?.data?.message;
      setSubmitError(
        typeof message === 'string'
          ? message
          : Array.isArray(message)
          ? message.join(', ')
          : 'Failed to create product'
      );
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: Omit<CreateProductDto, 'storeId'>) =>
      productsApi.update(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['stores'] });
      navigate(`/products/${id}`);
    },
    onError: (error: AxiosError<ApiError>) => {
      const message = error.response?.data?.message;
      setSubmitError(
        typeof message === 'string'
          ? message
          : Array.isArray(message)
          ? message.join(', ')
          : 'Failed to update product'
      );
    },
  });

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.length > 100) {
      newErrors.name = 'Name must be less than 100 characters';
    }

    if (formData.description && formData.description.length > 500) {
      newErrors.description = 'Description must be less than 500 characters';
    }

    if (!formData.category) {
      newErrors.category = 'Category is required';
    }

    if (formData.price < 0) {
      newErrors.price = 'Price must be non-negative';
    } else if (formData.price > 999999.99) {
      newErrors.price = 'Price is too high';
    }

    if (formData.quantity < 0) {
      newErrors.quantity = 'Quantity must be non-negative';
    } else if (!Number.isInteger(formData.quantity)) {
      newErrors.quantity = 'Quantity must be a whole number';
    }

    if (!isEdit && !formData.storeId) {
      newErrors.storeId = 'Store is required';
    }

    if (formData.sku && formData.sku.length > 50) {
      newErrors.sku = 'SKU must be less than 50 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (!validate()) return;

    if (isEdit) {
      const { storeId, ...updateData } = formData;
      updateMutation.mutate({
        ...updateData,
        description: updateData.description || undefined,
        sku: updateData.sku || undefined,
      });
    } else {
      createMutation.mutate({
        ...formData,
        description: formData.description || undefined,
        sku: formData.sku || undefined,
      });
    }
  };

  const storeOptions = stores?.map((s) => ({ value: s.id, label: s.name })) || [];
  const isPending = createMutation.isPending || updateMutation.isPending;

  if ((isEdit && productLoading) || storesLoading) {
    return <LoadingPage />;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link to={isEdit ? `/products/${id}` : '/products'}>
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{isEdit ? 'Edit Product' : 'Create New Product'}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {submitError && <Alert variant="error">{submitError}</Alert>}

            <Input
              id="name"
              label="Product Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              error={errors.name}
              placeholder="Enter product name"
              required
            />

            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Description
              </label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                rows={3}
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter product description"
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-600">{errors.description}</p>
              )}
            </div>

            <Select
              id="category"
              label="Category"
              options={categoryOptions}
              value={formData.category}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  category: e.target.value as ProductCategory,
                })
              }
              error={errors.category}
            />

            {!isEdit && (
              <Select
                id="storeId"
                label="Store"
                options={storeOptions}
                value={formData.storeId}
                onChange={(e) =>
                  setFormData({ ...formData, storeId: e.target.value })
                }
                error={errors.storeId}
                placeholder="Select a store"
              />
            )}

            <div className="grid grid-cols-2 gap-4">
              <Input
                id="price"
                type="number"
                label="Price ($)"
                value={formData.price}
                onChange={(e) =>
                  setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })
                }
                error={errors.price}
                min="0"
                step="0.01"
                required
              />

              <Input
                id="quantity"
                type="number"
                label="Quantity"
                value={formData.quantity}
                onChange={(e) =>
                  setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })
                }
                error={errors.quantity}
                min="0"
                step="1"
                required
              />
            </div>

            <Input
              id="sku"
              label="SKU (Stock Keeping Unit)"
              value={formData.sku}
              onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
              error={errors.sku}
              placeholder="e.g., PROD-001"
            />

            <div className="flex items-center">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) =>
                  setFormData({ ...formData, isActive: e.target.checked })
                }
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="isActive" className="ml-2 text-sm text-gray-700">
                Product is active
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Link to={isEdit ? `/products/${id}` : '/products'}>
                <Button variant="secondary" type="button">
                  Cancel
                </Button>
              </Link>
              <Button type="submit" isLoading={isPending}>
                {isEdit ? 'Update Product' : 'Create Product'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

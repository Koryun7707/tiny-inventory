import { useState, useEffect, FormEvent } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { storesApi } from '../api/stores';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  Input,
  Alert,
  LoadingPage,
} from '../components/ui';
import { AxiosError } from 'axios';
import type { ApiError, CreateStoreDto } from '../types';

export function StoreFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEdit = !!id;

  const [formData, setFormData] = useState<CreateStoreDto>({
    name: '',
    address: '',
    phone: '',
    isActive: true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');

  const { data: store, isLoading: storeLoading } = useQuery({
    queryKey: ['stores', id],
    queryFn: () => storesApi.getById(id!),
    enabled: isEdit,
  });

  useEffect(() => {
    if (store) {
      setFormData({
        name: store.name,
        address: store.address,
        phone: store.phone || '',
        isActive: store.isActive,
      });
    }
  }, [store]);

  const createMutation = useMutation({
    mutationFn: storesApi.create,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['stores'] });
      navigate(`/stores/${data.id}`);
    },
    onError: (error: AxiosError<ApiError>) => {
      const message = error.response?.data?.message;
      setSubmitError(
        typeof message === 'string'
          ? message
          : Array.isArray(message)
          ? message.join(', ')
          : 'Failed to create store'
      );
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: CreateStoreDto) => storesApi.update(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stores'] });
      navigate(`/stores/${id}`);
    },
    onError: (error: AxiosError<ApiError>) => {
      const message = error.response?.data?.message;
      setSubmitError(
        typeof message === 'string'
          ? message
          : Array.isArray(message)
          ? message.join(', ')
          : 'Failed to update store'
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

    if (!formData.address.trim()) {
      newErrors.address = 'Address is required';
    } else if (formData.address.length > 255) {
      newErrors.address = 'Address must be less than 255 characters';
    }

    if (formData.phone && !/^[\d\s\-+()]+$/.test(formData.phone)) {
      newErrors.phone = 'Invalid phone number format';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (!validate()) return;

    const data = {
      ...formData,
      phone: formData.phone || undefined,
    };

    if (isEdit) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  if (isEdit && storeLoading) {
    return <LoadingPage />;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link to={isEdit ? `/stores/${id}` : '/stores'}>
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{isEdit ? 'Edit Store' : 'Create New Store'}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {submitError && (
              <Alert variant="error">{submitError}</Alert>
            )}

            <Input
              id="name"
              label="Store Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              error={errors.name}
              placeholder="Enter store name"
              required
            />

            <Input
              id="address"
              label="Address"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              error={errors.address}
              placeholder="Enter store address"
              required
            />

            <Input
              id="phone"
              label="Phone Number"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              error={errors.phone}
              placeholder="+1-555-0100"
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
                Store is active
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Link to={isEdit ? `/stores/${id}` : '/stores'}>
                <Button variant="secondary" type="button">
                  Cancel
                </Button>
              </Link>
              <Button type="submit" isLoading={isPending}>
                {isEdit ? 'Update Store' : 'Create Store'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

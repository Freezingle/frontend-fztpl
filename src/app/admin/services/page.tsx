
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { RequireAuth } from '@/components/ui/RequireAuth';
import { useAuth } from '@/platform/auth/AuthContext';
import {
  useCreateService,
  useListServices,
  useDeleteService,
  useUpdateService,
  type ServiceRead_,
} from '@/app/api/hooks';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Spinner } from '@/components/ui/Spinner';
import { Alert } from '@/components/ui/Alert';
import { EmptyState } from '@/components/ui/EmptyState';

export default function AdminServicesPage() {
  const { user, status } = useAuth();

  const {
    data: services,
    error,
    status: listStatus,
    reload,
  } = useListServices();

  const { create } = useCreateService();
  const { remove } = useDeleteService();
  const { update } = useUpdateService();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [duration, setDuration] = useState('');

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);

  const router = useRouter();

  useEffect(() => {
    if (status === 'authenticated' && !user) {
      router.push('/');
    }
  }, [status, user, router]);

  // Populate form with existing service data
  const handleEdit = (service: ServiceRead_) => {
    setEditingId(service.id);
    setName(service.name);
    setDescription(service.description ?? '');
    setPrice(String(service.price));
    setDuration(String(service.duration_minutes));
    setErrorMessage(null);

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  // Reset form and exit edit mode
  const resetForm = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setPrice('');
    setDuration('');
    setErrorMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!name.trim()) {
      setErrorMessage('Service name is required.');
      return;
    }

    if (!price.trim()) {
      setErrorMessage('Price is required.');
      return;
    }

    if (!duration.trim()) {
      setErrorMessage('Duration is required.');
      return;
    }

    const parsedPrice = Number(price);
    const parsedDuration = Number(duration);

    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setErrorMessage('Enter a valid price.');
      return;
    }

    if (
      !Number.isInteger(parsedDuration) ||
      parsedDuration <= 0
    ) {
      setErrorMessage('Enter a valid duration in minutes.');
      return;
    }

    setLoading(true);

    const input = {
      name: name.trim(),
      description: description.trim() || null,
      price: parsedPrice,
      duration_minutes: parsedDuration,
    };

    try {
      if (editingId) {
        // Update existing service
        const res = await update(editingId, input);

        if (!res.success) {
          setErrorMessage(res.message ?? 'Failed to update service.');
          return;
        }

        resetForm();
        await reload();
      } else {
        // Create new service
        const res = await create(input);

        if (!res.success) {
          setErrorMessage(res.message ?? 'Failed to create service.');
          return;
        }

        resetForm();
        await reload();
      }
    } catch {
      setErrorMessage('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (
    id: string,
    serviceName: string
  ) => {
    if (!confirm(`Delete "${serviceName}"?`)) return;

    setDeletingId(id);
    setErrorMessage(null);

    try {
      const res = await remove(id);

      if (res.success) {
        if (editingId === id) {
          resetForm();
        }

        await reload();
      } else {
        setErrorMessage(res.message ?? 'Failed to delete service.');
      }
    } catch {
      setErrorMessage('Something went wrong. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <RequireAuth allowedRoles="ADMIN">
      <div className="page-content">
        <h1 className="page-title">Service management</h1>

        <p className="page-description">
          Create, edit, and delete services.
        </p>

        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Existing services
          </h2>

          <Button
            as="a"
            href="/admin/services/new"
            className="btn btn-primary"
          >
            Create service
          </Button>
        </div>

        {/* Create / Edit Form */}
        <div className="card p-6 sm:p-8 mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-slate-900">
              {editingId ? 'Edit service' : 'Create service'}
            </h2>

            {editingId && (
              <span className="text-sm text-blue-600 font-medium">
                Editing service
              </span>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <div className="space-y-2 sm:col-span-2">
              <label
                htmlFor="name"
                className="text-sm font-medium text-slate-700"
              >
                Name
              </label>

              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Haircut, massage, etc."
                disabled={loading}
                className="form-input"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="description"
                className="text-sm font-medium text-slate-700"
              >
                Description
              </label>

              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short description of the service"
                disabled={loading}
                className="form-input min-h-[80px]"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="price"
                className="text-sm font-medium text-slate-700"
              >
                Price ($)
              </label>

              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="25.00"
                disabled={loading}
                className="form-input"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="duration"
                className="text-sm font-medium text-slate-700"
              >
                Duration (minutes)
              </label>

              <Input
                id="duration"
                type="number"
                min="1"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="30"
                disabled={loading}
                className="form-input"
              />
            </div>

            <div className="flex gap-3 pt-2 sm:col-span-2">
              <Button
                type="submit"
                loading={loading}
                disabled={loading}
                className="btn btn-primary flex-1"
              >
                {loading ? <Spinner /> : null}
                {loading
                  ? editingId ? 'Updating...' : 'Creating...'
                  : editingId ? 'Update service' : 'Create service'}
              </Button>

              {editingId && (
                <Button
                  type="button"
                  variant="ghost"
                  disabled={loading}
                  onClick={resetForm}
                >
                  Cancel
                </Button>
              )}
            </div>
          </form>

          {errorMessage && (
            <Alert
              variant="error"
              message={errorMessage}
              className="mt-3"
            />
          )}
        </div>

        {/* Services List */}
        {listStatus === 'loading' ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Spinner />
            <p className="mt-4 text-sm text-slate-500">
              Loading services...
            </p>
          </div>
        ) : error ? (
          <Alert
            variant="error"
            message={error}
            className="mb-4"
          />
        ) : !services || services.length === 0 ? (
          <div className="card p-8 text-center">
            <EmptyState
              title="No services yet"
              text="Create your first service to get started."
              icon="→"
              actionLabel="Add service"
              onClick={() => window.scrollTo({
                top: 0,
                behavior: 'smooth',
              })}
            />
          </div>
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left font-semibold text-slate-500 px-4 py-3">
                    Name
                  </th>
                  <th className="text-left font-semibold text-slate-500 px-4 py-3">
                    Description
                  </th>
                  <th className="text-left font-semibold text-slate-500 px-4 py-3">
                    Price
                  </th>
                  <th className="text-left font-semibold text-slate-500 px-4 py-3">
                    Duration
                  </th>
                  <th className="text-left font-semibold text-slate-500 px-4 py-3">
                    Active
                  </th>
                  <th className="text-left font-semibold text-slate-500 px-4 py-3">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {services.map((service) => (
                  <tr
                    key={service.id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {service.name}
                    </td>

                    <td className="px-4 py-3 text-slate-500 max-w-[200px] truncate">
                      {service.description || '—'}
                    </td>

                    <td className="px-4 py-3 font-medium text-slate-900">
                      ${Number(service.price).toFixed(2)}
                    </td>

                    <td className="px-4 py-3 text-slate-500">
                      {service.duration_minutes} min
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          service.is_active
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-100 text-slate-500 border border-slate-200'
                        }`}
                      >
                        <span
                          className={`inline-block w-1.5 h-1.5 rounded-full ${
                            service.is_active
                              ? 'bg-emerald-500'
                              : 'bg-slate-400'
                          }`}
                          aria-hidden="true"
                        />

                        {service.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleEdit(service)}
                          disabled={loading || !!deletingId}
                        >
                          Edit
                        </Button>

                        <Button
                          size="sm"
                          onClick={() =>
                            handleDelete(service.id, service.name)
                          }
                          disabled={
                            deletingId === service.id ||
                            loading ||
                            !!deletingId
                          }
                        >
                          {deletingId === service.id
                            ? <Spinner />
                            : 'Delete'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </RequireAuth>
  );
}

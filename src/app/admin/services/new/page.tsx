'use client';

import { useState } from 'react'
import { useRouter } from 'next/navigation';
import { RequireAuth } from '@/components/ui/RequireAuth';
import { useCreateService } from '@/app/api/hooks';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Spinner } from '@/components/ui/Spinner';
import { Alert } from '@/components/ui/Alert';


export default function CreateServicePage() {
  const { create, status, error, data } = useCreateService();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [duration, setDuration] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  const handleCreate = async (e: React.FormEvent) => {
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

    const parsedPrice = Number.parseFloat(price);
    const parsedDuration = Number.parseInt(duration, 10);

    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setErrorMessage('Enter a valid price.');
      return;
    }
    if (Number.isNaN(parsedDuration) || parsedDuration <= 0) {
      setErrorMessage('Enter a valid duration in minutes.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await create({
        name: name.trim(),
        description: description.trim() || null,
        price: parsedPrice,
        duration_minutes: parsedDuration,
      });

      if (res.success && res.data) {
        setName('');
        setDescription('');
        setPrice('');
        setDuration('');
        setSubmitting(false);
        router.push('/admin/services');
        router.refresh();
      } else {
        setErrorMessage(res.message ?? 'Failed to create service.');
      }
    } catch {
      setErrorMessage('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <RequireAuth allowedRoles="ADMIN">
      <div className="page-content">
        <h1 className="page-title">Create service</h1>
        <p className="page-description">
          Add a new service that customers can book.
        </p>

        {/* Success state */}
        {status === 'success' && data ? (
          <div className="card p-8 text-center">
            <div className="empty-icon text-3xl text-emerald-500 mb-3">✓</div>
            <h2 className="text-lg font-semibold text-slate-900">Service created</h2>
            <p className="mt-1 text-sm text-slate-500">{data.name}</p>
            <Button
              variant="secondary"
              onClick={() => router.push('/admin/services')}
              className="mt-4"
            >
              Back to services
            </Button>
          </div>
        ) : (
          <div className="card p-6 sm:p-8 mb-8">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">
              Service details
            </h2>
            <form
              onSubmit={handleCreate}
              noValidate
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              <div className="space-y-2 sm:col-span-2">
                <label
                  htmlFor="name"
                  className="text-sm font-medium text-slate-700"
                >
                  Service name
                </label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Haircut, massage, etc."
                  disabled={submitting}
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
                  disabled={submitting}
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
                  disabled={submitting}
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
                  disabled={submitting}
                  className="form-input"
                />
              </div>

              <div className="flex gap-3 pt-2 sm:col-span-2">
                <Button
                  type="submit"
                  loading={submitting}
                  disabled={submitting}
                  className="btn btn-primary flex-1"
                >
                  {submitting ? <Spinner /> : null}
                  {submitting ? 'Creating...' : 'Create service'}
                </Button>
              </div>
            </form>

            {errorMessage && (
              <Alert variant="error" message={errorMessage} className="mt-3" />
            )}
            {error && (
              <Alert variant="error" message={error} className="mt-3" />
            )}
          </div>
        )}
      </div>
    </RequireAuth>
  );
}

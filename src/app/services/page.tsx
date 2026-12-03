'use client';

import { useCallback, useMemo, useState, type FormEvent } from 'react';
import { useAuth } from '@/platform/auth/AuthContext';
import {
  useListServices,
  useCreateService,
  useCreateBooking,
} from '@/app/api/hooks';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';

type ServiceStatus = 'ACTIVE' | 'INACTIVE';

type SelectedService = {
  id: string;
  name: string;
};

function ServicesList() {
  const { data, error, status, reload } = useListServices();

  const [search, setSearch] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ServiceStatus>('ALL');

  const [selectedService, setSelectedService] =
    useState<SelectedService | null>(null);

  const handleRetry = useCallback(() => {
    void reload();
  }, [reload]);

  const filteredServices = useMemo(() => {
    if (!data) return [];

    const normalizedSearch = search.trim().toLowerCase();

    return data.filter((service) => {
      const matchesSearch =
        !normalizedSearch ||
        service.name.toLowerCase().includes(normalizedSearch) ||
        (service.description ?? '').toLowerCase().includes(normalizedSearch);

      const price = Number(service.price);

      const matchesMinPrice =
        minPrice === '' || price >= Number(minPrice);

      const matchesMaxPrice =
        maxPrice === '' || price <= Number(maxPrice);

      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'ACTIVE' && service.is_active) ||
        (statusFilter === 'INACTIVE' && !service.is_active);

      return (
        matchesSearch &&
        matchesMinPrice &&
        matchesMaxPrice &&
        matchesStatus
      );
    });
  }, [data, search, minPrice, maxPrice, statusFilter]);

  const clearFilters = () => {
    setSearch('');
    setMinPrice('');
    setMaxPrice('');
    setStatusFilter('ALL');
  };

  const hasFilters =
    search !== '' ||
    minPrice !== '' ||
    maxPrice !== '' ||
    statusFilter !== 'ALL';

  if (status === 'loading' && !data) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <Spinner />
        <p className="mt-4 text-sm text-slate-500">
          Loading services...
        </p>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="card p-8 text-center">
        <p className="text-sm text-scarlet-700">
          Failed to load services. {error}
        </p>

        <button
          type="button"
          className="btn btn-sm btn-primary mt-4"
          onClick={handleRetry}
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="card p-5">
        <div className="flex flex-col gap-4">
          <div>
            <label
              htmlFor="service-search"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Search services
            </label>

            <input
              id="service-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or description..."
              className="block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label
                htmlFor="min-price"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Minimum price ($)
              </label>

              <input
                id="min-price"
                type="number"
                min="0"
                step="0.01"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="No minimum"
                className="block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label
                htmlFor="max-price"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Maximum price ($)
              </label>

              <input
                id="max-price"
                type="number"
                min="0"
                step="0.01"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="No maximum"
                className="block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label
                htmlFor="status-filter"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Service status
              </label>

              <select
                id="status-filter"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as 'ALL' | ServiceStatus)
                }
                className="block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="ALL">All statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-500">
              Showing{' '}
              <span className="font-semibold text-slate-900">
                {filteredServices.length}
              </span>{' '}
              of{' '}
              <span className="font-semibold text-slate-900">
                {data?.length ?? 0}
              </span>{' '}
              services
            </p>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-sm font-medium text-brand-600 hover:text-brand-700"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Refresh error */}
      {error && data && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          Unable to refresh services: {error}
        </div>
      )}

      {/* Services table */}
      {!filteredServices.length ? (
        <div className="card p-10 text-center">
          <h3 className="text-lg font-semibold text-slate-900">
            {data?.length ? 'No matching services' : 'No services available'}
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            {data?.length
              ? 'Try changing your search or filters.'
              : 'There are no services to show right now. Check back later.'}
          </p>

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 text-sm font-medium text-brand-600 hover:text-brand-700"
            >
              Clear all filters
            </button>
          )}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Service name
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Description
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Price
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Duration
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Status
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredServices.map((service) => (
                  <tr
                    key={service.id}
                    className="transition-colors hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-slate-900">
                        {service.name}
                      </p>
                    </td>

                    <td className="max-w-sm px-6 py-4">
                      <p className="line-clamp-2 text-sm text-slate-500">
                        {service.description || 'No description'}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-slate-900">
                      ${Number(service.price).toFixed(2)}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                      {service.duration_minutes} min
                    </td>

                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          service.is_active
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {service.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-6 py-4">
                      {service.is_active ? (
                        <Button
                          type="button"
                          variant="primary"
                          onClick={() =>
                            setSelectedService({
                              id: service.id,
                              name: service.name,
                            })
                          }
                        >
                          Book
                        </Button>
                      ) : (
                        <span className="text-sm text-slate-400">
                          Unavailable
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Booking modal */}
      {selectedService && (
        <BookingModal
          service={selectedService}
          onClose={() => setSelectedService(null)}
        />
      )}
    </div>
  );
}

export default function ServicesPage() {
  const { user } = useAuth();

  return (
    <div>
      <div>
        <h1 className="page-title">Services</h1>

        <p className="page-description">
          Browse and manage available services.
        </p>
      </div>

      <div className="page-content">
        <ServicesList />

        {user?.role === 'ADMIN' && (
          <section className="mt-8">
            <CreateServiceForm />
          </section>
        )}
      </div>
    </div>
  );
}

// Booking modal.
function BookingModal({
  service,
  onClose,
}: {
  service: SelectedService;
  onClose: () => void;
}) {
  const { create, status, error } = useCreateBooking();

  const [scheduledAt, setScheduledAt] = useState('');
  const [notes, setNotes] = useState('');
  const [success, setSuccess] = useState(false);

  const getLocalDateTime = () => {
    const date = new Date();
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());

    return date.toISOString().slice(0, 16);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!scheduledAt) {
      return;
    }

    const selectedDate = new Date(scheduledAt);

    if (Number.isNaN(selectedDate.getTime())) {
      return;
    }

    if (selectedDate <= new Date()) {
      return;
    }

    const result = await create({
      service_id: service.id,
      scheduled_at: selectedDate.toISOString(),
      notes: notes.trim() || null,
    });

    if (result.success) {
      setSuccess(true);
    } else {
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-modal-title"
        className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {success ? (
          <div className="py-6 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100">
              <svg
                className="h-7 w-7 text-emerald-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>

            <h2
              id="booking-modal-title"
              className="mt-4 text-xl font-semibold text-slate-900"
            >
              Booked successfully!
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Your booking for {service.name} has been submitted successfully.
            </p>

            <Button
              type="button"
              variant="primary"
              className="mt-6 w-full"
              onClick={onClose}
            >
              Done
            </Button>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between">
              <div>
                <h2
                  id="booking-modal-title"
                  className="text-xl font-semibold text-slate-900"
                >
                  Book a service
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Booking: {service.name}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                disabled={status === 'loading'}
                className="text-2xl leading-none text-slate-400 hover:text-slate-700 disabled:opacity-50"
                aria-label="Close booking modal"
              >
                &times;
              </button>
            </div>

            {error && (
              <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="booking-date"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Schedule date and time
                </label>

                <input
                  id="booking-date"
                  type="datetime-local"
                  required
                  min={getLocalDateTime()}
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  disabled={status === 'loading'}
                  className="block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label
                  htmlFor="booking-notes"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Notes <span className="text-slate-400">(optional)</span>
                </label>

                <textarea
                  id="booking-notes"
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any additional information about your booking..."
                  disabled={status === 'loading'}
                  className="block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={status === 'loading'}
                  className="w-full rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>

                <Button
                  type="submit"
                  variant="primary"
                  className="w-full"
                  disabled={status === 'loading'}
                >
                  {status === 'loading' ? 'Booking...' : 'Confirm booking'}
                </Button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

// Admin-only service creation form.
function CreateServiceForm() {
  const { create, status, error, setError } = useCreateService();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [duration, setDuration] = useState('');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const parsedPrice = Number(price);
    const parsedDuration = Number(duration);

    if (
      !name.trim() ||
      price.trim() === '' ||
      !Number.isFinite(parsedPrice) ||
      parsedPrice < 0 ||
      duration.trim() === '' ||
      !Number.isInteger(parsedDuration) ||
      parsedDuration < 1
    ) {
      setError('Please enter a valid name, price, and duration.');
      return;
    }

    const result = await create({
      name: name.trim(),
      description: description.trim() || null,
      price: parsedPrice,
      duration_minutes: parsedDuration,
    });

    if (result.success) {
      setName('');
      setDescription('');
      setPrice('');
      setDuration('');

      // Refresh the service list without reloading the page.
      window.dispatchEvent(new Event('services:created'));
    } else {
      setError(result.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card p-6">
      <h2 className="text-lg font-semibold text-slate-900">
        Create service
      </h2>

      {error && (
        <p className="mt-3 rounded-md bg-red-50 p-3 text-sm text-scarlet-700">
          {error}
        </p>
      )}

      <div className="mt-4 space-y-3">
        <div>
          <label
            htmlFor="create-name"
            className="block text-sm font-medium text-slate-700"
          >
            Name
          </label>

          <input
            id="create-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
            placeholder="e.g. Premium Consultation"
            disabled={status === 'loading'}
          />
        </div>

        <div>
          <label
            htmlFor="create-description"
            className="block text-sm font-medium text-slate-700"
          >
            Description (optional)
          </label>

          <textarea
            id="create-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
            rows={3}
            placeholder="Short description of the service"
            disabled={status === 'loading'}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="create-price"
              className="block text-sm font-medium text-slate-700"
            >
              Price ($)
            </label>

            <input
              id="create-price"
              type="number"
              min="0"
              step="0.01"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="0.00"
              disabled={status === 'loading'}
            />
          </div>

          <div>
            <label
              htmlFor="create-duration"
              className="block text-sm font-medium text-slate-700"
            >
              Duration (minutes)
            </label>

            <input
              id="create-duration"
              type="number"
              min="1"
              step="1"
              required
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="30"
              disabled={status === 'loading'}
            />
          </div>
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            disabled={status === 'loading'}
            className="w-full"
          >
            {status === 'loading' ? 'Creating...' : 'Create service'}
          </Button>
        </div>
      </div>
    </form>
  );
}
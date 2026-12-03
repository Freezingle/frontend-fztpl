'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { useGetService, useCreateBooking } from '@/app/api/hooks';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Spinner } from '@/components/ui/Spinner';
import { Alert } from '@/components/ui/Alert';

function BookingNewPageClient() {
  const searchParams = useSearchParams();
  const serviceId = searchParams?.get('service_id') ?? '';
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState<{
    id: string;
    service_name: string;
    price: number;
    scheduled_at: string;
  } | null>(null);
  const { data: service, error: serviceError, status: serviceStatus, setServiceId } =
    useGetService();
  const { create } = useCreateBooking();

  if (typeof window !== 'undefined' && !serviceId) {
    setServiceId(serviceId);
  }

  const availableService =
    serviceStatus === 'success' ? service : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!serviceId) return;

    setLoading(true);
    try {
      const res = await create({
        service_id: serviceId,
        scheduled_at: new Date().toISOString(),
        notes: notes || null,
      });
      if (res.success && res.data) {
        setBooking({
          id: res.data.id,
          service_name: res.data.service_name,
          price: res.data.price,
          scheduled_at: res.data.scheduled_at,
        });
      } else {
        setError(res.message ?? 'Booking failed.');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="page-title">Book a service</h1>
      <p className="page-description">
        Make a reservation for a service you selected.
      </p>

      {booking ? (
        <div className="card p-8 sm:p-10 text-center animate-slide-up">
          <h2 className="text-2xl font-extrabold text-slate-900">
            Booking confirmed
          </h2>
          <p className="mt-2 text-slate-500">
            Your booking ID is <span className="font-semibold text-slate-700">
              {booking.id}
            </span>
          </p>
          <div className="mt-6 bg-slate-50 rounded-xl p-4 sm:p-5 text-left">
            <p className="text-sm text-slate-600">
              <span className="font-semibold">Service:</span> {booking.service_name}
            </p>
            <p className="text-sm text-slate-600 mt-1">
              <span className="font-semibold">Price:</span> $
              {booking.price.toFixed(2)}
            </p>
            <p className="text-sm text-slate-600 mt-1">
              <span className="font-semibold">Scheduled:</span>{' '}
              {new Date(booking.scheduled_at).toLocaleString()}
            </p>
          </div>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <Button as="a" href="/my-bookings" className="btn btn-primary">
              View all bookings
            </Button>
            <Button
              variant="secondary"
              onClick={() => setBooking(null)}
              className="btn btn-secondary"
            >
              Book another
            </Button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="card p-8 sm:p-10 space-y-5 animate-slide-up"
        >
          <div className="space-y-2">
            <label htmlFor="service" className="text-sm font-medium text-slate-700">
              Service
            </label>
            {serviceStatus === 'loading' ? (
              <Spinner />
            ) : serviceError ? (
              <p className="text-sm text-scarlet-700">{serviceError}</p>
            ) : !availableService ? (
              <p className="text-sm text-scarlet-700">Could not load the selected service.</p>
            ) : (
              <Input
                id="service"
                value={availableService.name}
                readOnly
                className="bg-white"
              />
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="scheduled_at" className="text-sm font-medium text-slate-700">
              Date & time
            </label>
            <Input
              id="scheduled_at"
              type="datetime-local"
              value={new Date().toISOString().slice(0, 16)}
              onChange={(e) => setBooking({ id: '', service_name: '', price: 0, scheduled_at: e.target.value })}
              required
              className="form-input"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="notes" className="text-sm font-medium text-slate-700">
              Notes <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any special instructions?"
              className="form-textarea"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="submit" loading={loading} className="btn btn-primary flex-1">
              {loading ? <Spinner /> : null}
              {loading ? 'Booking...' : 'Confirm booking'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setBooking(null)}
              className="btn btn-secondary"
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {error && <Alert variant="error" message={error} className="mt-4" />}
    </div>
  );
}

export default function BookingNewPage() {
  return (
    <Suspense fallback={<div className="flex flex-col items-center justify-center py-24"><Spinner /><p className="mt-4 text-sm text-slate-500">Loading...</p></div>}>
      <BookingNewPageClient />
    </Suspense>
  );
}

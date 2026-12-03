
'use client';

import { useEffect, useState } from 'react';
import {
  useGetMyBookings,
  useCancelBooking,
} from '@/app/api/hooks';
import { BookingCard } from '@/components/ui/BookingCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { Spinner } from '@/components/ui/Spinner';

function MyBookingsList() {
  const {
    data,
    error,
    status,
    reload,
  } = useGetMyBookings();

  const {
    cancel,
    status: cancelStatus,
  } = useCancelBooking();

  const [cancellingBookingId, setCancellingBookingId] =
    useState<string | null>(null);

  const [cancelError, setCancelError] = useState<string | null>(null);

  useEffect(() => {
    void reload();
  }, [reload]);

  const handleCancelBooking = async (bookingId: string) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this booking?'
    );

    if (!confirmed) return;

    setCancellingBookingId(bookingId);
    setCancelError(null);

    try {
      const result = await cancel(bookingId);

      if (!result.success) {
        setCancelError(result.message || 'Failed to cancel booking.');
        return;
      }

      // Refresh bookings after successful cancellation.
      await reload();
    } catch {
      setCancelError('Something went wrong while cancelling your booking.');
    } finally {
      setCancellingBookingId(null);
    }
  };

  if (status === 'loading' || status === 'idle') {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <Spinner />
        <p className="mt-4 text-sm text-slate-500">
          Loading bookings...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card p-8 text-center">
        <p className="text-sm text-scarlet-700">
          Failed to load bookings. {error}
        </p>

        <button
          className="btn btn-sm btn-primary mt-4"
          onClick={() => void reload()}
        >
          Try again
        </button>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <EmptyState
        title="No bookings yet"
        text="You haven't booked any services. Browse the available services and make your first booking."
        icon="→"
        actionLabel="Browse services"
        onClick={() => {
          window.location.href = '/services';
        }}
      />
    );
  }

  return (
    <div>
      {cancelError && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {cancelError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {data.map((booking) => {
          const canCancel =
            booking.status === 'PENDING' ||
            booking.status === 'CONFIRMED';

          const isCancelling =
            cancellingBookingId === booking.id;

          return (
            <div key={booking.id} className="flex flex-col">
              <BookingCard booking={booking} />

              {canCancel && (
                <div className="mt-3">
                  <button
                    type="button"
                    disabled={isCancelling || cancelStatus === 'loading'}
                    onClick={() => handleCancelBooking(booking.id)}
                    className="btn btn-sm w-full border border-red-300 bg-white text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isCancelling ? (
                      <span className="flex items-center justify-center gap-2">
                        <Spinner />
                        Cancelling...
                      </span>
                    ) : (
                      'Cancel Booking'
                    )}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function MyBookingsPage() {
  return (
    <div>
      <h1 className="page-title">My bookings</h1>

      <p className="page-description">
        View and manage the appointments you have made.
      </p>

      <div className="page-content">
        <MyBookingsList />
      </div>
    </div>
  );
}


'use client';

import { useEffect, useState } from 'react'
import { RequireAuth } from '@/components/ui/RequireAuth';
import {
  useListBookings,
  useUpdateBookingStatus,
  useCancelBooking,
} from '@/app/api/hooks';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { Alert } from '@/components/ui/Alert';
import { EmptyState } from '@/components/ui/EmptyState';

type BookingStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED';

const STATUSES: BookingStatus[] = [
  'PENDING',
  'CONFIRMED',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
];

export default function AdminBookingsPage() {
  const {
    data: bookings,
    error,
    status,
    reload,
  } = useListBookings();

  const { update } = useUpdateBookingStatus();
  const { cancel } = useCancelBooking();

  const [statusFilter, setStatusFilter] = useState('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] =
    useState<BookingStatus>('PENDING');

  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Fetch all bookings when the page loads.
  useEffect(() => {
    void reload();
  }, [reload]);

  const filteredBookings =
    bookings?.filter(
      (booking) =>
        statusFilter === 'all' || booking.status === statusFilter,
    ) ?? [];

  const handleEdit = (bookingId: string, currentStatus: BookingStatus) => {
    setEditingId(bookingId);
    setSelectedStatus(() => currentStatus);
    setActionError(null);
    setActionSuccess(null);
  };

  const handleSave = async (bookingId: string) => {
    setActionLoading(true);
    setActionError(null);
    setActionSuccess(null);

    try {
      const result = await update(bookingId, selectedStatus);

      if (!result.success) {
        setActionError(result.message || 'Failed to update booking status.');
        return;
      }

      setEditingId(null);
      setActionSuccess('Booking status updated successfully.');

      await reload();
    } catch {
      setActionError('Something went wrong while updating the booking.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async (bookingId: string) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this booking? This action cannot be undone.',
    );

    if (!confirmed) return;

    setActionLoading(true);
    setActionError(null);
    setActionSuccess(null);

    try {
      const result = await cancel(bookingId);

      if (!result.success) {
        setActionError(result.message || 'Failed to cancel booking.');
        return;
      }

      setEditingId(null);
      setActionSuccess('Booking cancelled successfully.');

      await reload();
    } catch {
      setActionError('Something went wrong while cancelling the booking.');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusStyles = (bookingStatus: string) => {
    switch (bookingStatus) {
      case 'PENDING':
        return 'bg-amber-50 text-amber-700 border-amber-200';

      case 'CONFIRMED':
        return 'bg-blue-50 text-blue-700 border-blue-200';

      case 'IN_PROGRESS':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';

      case 'COMPLETED':
        return 'bg-green-50 text-green-700 border-green-200';

      case 'CANCELLED':
        return 'bg-slate-100 text-slate-500 border-slate-200';

      default:
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  return (
    <RequireAuth allowedRoles="ADMIN">
      <div className="page-content">
        <h1 className="page-title">Booking management</h1>

        <p className="page-description">
          Review, update, and cancel customer bookings.
        </p>

        {/* Feedback */}
        {actionError && (
          <Alert
            variant="error"
            message={actionError}
            className="mb-4"
          />
        )}

        {actionSuccess && (
          <Alert
            variant="success"
            message={actionSuccess}
            className="mb-4"
          />
        )}

        {/* Filters */}
        <div className="card mb-8 p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              Filter bookings
            </h2>

            <div className="flex flex-wrap gap-2">
              {[
                { value: 'all', label: 'All' },
                { value: 'PENDING', label: 'Pending' },
                { value: 'CONFIRMED', label: 'Confirmed' },
                { value: 'IN_PROGRESS', label: 'In progress' },
                { value: 'COMPLETED', label: 'Completed' },
                { value: 'CANCELLED', label: 'Cancelled' },
              ].map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setStatusFilter(item.value)}
                  className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                    statusFilter === item.value
                      ? 'bg-brand-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bookings table */}
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[1050px] text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="px-4 py-3 text-left font-semibold text-slate-500">
                  Service
                </th>

                <th className="px-4 py-3 text-left font-semibold text-slate-500">
                  Customer
                </th>

                <th className="px-4 py-3 text-left font-semibold text-slate-500">
                  Scheduled
                </th>

                <th className="px-4 py-3 text-left font-semibold text-slate-500">
                  Price
                </th>

                <th className="px-4 py-3 text-left font-semibold text-slate-500">
                  Duration
                </th>

                <th className="px-4 py-3 text-left font-semibold text-slate-500">
                  Status
                </th>

                <th className="px-4 py-3 text-left font-semibold text-slate-500">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {status === 'loading' && !bookings ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center">
                    <Spinner />
                    <p className="mt-2 text-sm text-slate-500">
                      Loading bookings...
                    </p>
                  </td>
                </tr>
              ) : error && !bookings ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center">
                    <Alert variant="error" message={error} />

                    <Button
                      variant="primary"
                      size="sm"
                      className="mt-4"
                      onClick={() => void reload()}
                    >
                      Try again
                    </Button>
                  </td>
                </tr>
              ) : filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center">
                    <EmptyState
                      title="No bookings"
                      text="There are no bookings matching this filter."
                      icon="∅"
                      actionLabel="Refresh"
                      onClick={() => void reload()}
                    />
                  </td>
                </tr>
              ) : (
                filteredBookings.map((booking) => {
                  const isEditing = editingId === booking.id;

                  const isTerminal =
                    booking.status === 'COMPLETED' ||
                    booking.status === 'CANCELLED';

                  return (
                    <tr
                      key={booking.id}
                      className="transition-colors hover:bg-slate-50"
                    >
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {booking.service_name}
                      </td>

                      <td className="px-4 py-3 text-slate-500">
                        {booking.customer_id.slice(0, 8)}…
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                        {new Date(booking.scheduled_at).toLocaleString()}
                      </td>

                      <td className="px-4 py-3 font-medium text-slate-900">
                        ${Number(booking.price).toFixed(2)}
                      </td>

                      <td className="px-4 py-3 text-slate-500">
                        {booking.duration_minutes} min
                      </td>

                      <td className="px-4 py-3">
                        {isEditing ? (
                          <select
                            value={selectedStatus}
                            onChange={(e) =>
                              setSelectedStatus(
                                e.target.value as BookingStatus,
                              )
                            }
                            disabled={actionLoading}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                          >
                            {STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s.replace('_', ' ')}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${getStatusStyles(
                              booking.status,
                            )}`}
                          >
                            {booking.status.replace('_', ' ')}
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        {isEditing ? (
                          <div className="flex items-center gap-2">
                            <Button
                              variant="primary"
                              size="sm"
                              disabled={actionLoading}
                              onClick={() => void handleSave(booking.id)}
                            >
                              {actionLoading ? 'Saving...' : 'Save'}
                            </Button>

                            <Button
                              variant="secondary"
                              size="sm"
                              disabled={actionLoading}
                              onClick={() => {
                                setEditingId(null);
                                setActionError(null);
                              }}
                            >
                              Discard
                            </Button>

                            {!isTerminal && (
                              <Button
                                variant="danger"
                                size="sm"
                                disabled={actionLoading}
                                onClick={() => void handleCancel(booking.id)}
                              >
                                Cancel booking
                              </Button>
                            )}
                          </div>
                        ) : (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() =>
                              handleEdit(
                                booking.id,
                                booking.status as BookingStatus,
                              )
                            }
                          >
                            Edit
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {error && bookings && (
          <Alert
            variant="error"
            message={`Unable to refresh bookings: ${error}`}
            className="mt-4"
          />
        )}
      </div>
    </RequireAuth>
  );
}

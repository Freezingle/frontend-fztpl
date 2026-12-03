'use client';

import { Suspense, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@/platform/auth/AuthContext';
import { useGetMyBookings } from '@/app/api/hooks';
import { BookingCard } from '@/components/ui/BookingCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { Spinner } from '@/components/ui/Spinner';

function ProfileContent() {
  const { user, status } = useAuth();
  const { data: bookings, error, status: bookingsStatus, reload } = useGetMyBookings();

  const handleRetry = useCallback(() => reload(), [reload]);

  if (status !== 'authenticated' || !user) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="text-sm text-slate-500">You must be logged in to view your profile.</p>
        <Link
          href="/login"
          className="mt-4 inline-flex items-center gap-2 font-medium rounded-lg bg-transparent-600 text-white px-4 py-2 text-sm hover:bg-transparent-700 transition-colors"
        >
          Log in
        </Link>
      </div>
    );
  }

  return (
    <div className="page-content max-w-5xl">
      {/* Profile header */}
      <div className="card p-6 sm:p-10 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-6">
          <div className="w-20 h-20 rounded-full bg-transparent-100 flex items-center justify-center shrink-0">
            <span className="text-3xl font-bold text-brand-600">
              {user.full_name?.charAt(0)?.toUpperCase() ?? user.email.charAt(0).toUpperCase()}
            </span>
          </div>

          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              {user.full_name ?? 'Profile'}
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">{user.email}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border ${
                  user.role === 'ADMIN'
                    ? 'bg-blue-50 text-blue-700 border-blue-200'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}
              >
                <span
                  className={`inline-block w-1.5 h-1.5 rounded-full ${
                    user.role === 'ADMIN' ? 'bg-blue-500' : 'bg-emerald-500'
                  }`}
                  aria-hidden="true"
                />
                {user.role}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border ${
                  user.is_active
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-slate-100 text-slate-500 border-slate-200'
                }`}
              >
                <span
                  className={`inline-block w-1.5 h-1.5 rounded-full ${
                    user.is_active ? 'bg-emerald-500' : 'bg-slate-400'
                  }`}
                  aria-hidden="true"
                />
                {user.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {/* Bookings section */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-900">My bookings</h2>
            <Link
              href="/my-bookings"
              className="text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              View all →
            </Link>
          </div>

          {bookingsStatus === 'loading' && (
            <div className="flex flex-col items-center justify-center py-12">
              <Spinner />
              <p className="mt-4 text-sm text-slate-500">Loading bookings...</p>
            </div>
          )}

          {bookingsStatus === 'error' && (
            <div className="card p-8 text-center">
              <p className="text-sm text-scarlet-700">Failed to load bookings. {error}</p>
              <button
                className="btn btn-sm btn-primary mt-4"
                onClick={handleRetry}
              >
                Try again
              </button>
            </div>
          )}

          {bookingsStatus === 'success' && (!bookings || bookings.length === 0) && (
            <div className="card p-8 text-center">
              <EmptyState
                title="No bookings yet"
                text="You haven&apos;t made any bookings. Browse services to get started."
                icon="→"
                actionLabel="Browse services"
                onClick={() => (window.location.href = '/services')}
              />
            </div>
          )}

          {bookingsStatus === 'success' && bookings && bookings.length > 0 && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {bookings.map((booking) => (
                <BookingCard key={booking.id} booking={booking} />
              ))}
            </div>
          )}
        </section>

        {/* Quick stats */}
        <section className="card p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Activity</h2>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-slate-900">
                {bookings?.length ?? 0}
              </p>
              <p className="text-xs text-slate-500 mt-1">Total bookings</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-brand-600">
                {bookings?.filter((b) => b.status === 'CONFIRMED' || b.status === 'COMPLETED').length ?? 0}
              </p>
              <p className="text-xs text-slate-500 mt-1">Completed</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-slate-900">
                {bookings?.filter((b) => b.status === 'PENDING').length ?? 0}
              </p>
              <p className="text-xs text-slate-500 mt-1">Pending</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<div className="flex flex-col items-center justify-center py-24"><Spinner /><p className="mt-4 text-sm text-slate-500">Loading profile...</p></div>}>
      <ProfileContent />
    </Suspense>
  );
}

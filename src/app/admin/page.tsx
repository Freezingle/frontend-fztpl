'use client';

import Link from 'next/link';

export default function AdminDashboardPage() {
  return (
    <div className="page-content">
      <h1 className="page-title">Admin dashboard</h1>
      <p className="page-description">
        Manage services and bookings from here.
      </p>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <Link
          href="/admin/services"
          className="card p-6 text-center hover:-translate-y-0.5 transition-transform"
        >
          <div className="w-12 h-12 rounded-full bg-transparent-100 flex items-center justify-center mx-auto">
            <svg
              className="w-6 h-6 text-brand-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 6.253v13m0-13C10.839 5.477 9.246 5 7.5 5S4.161 5.477 3 6.253v13C4.161 18.477 5.754 18 7.5 18s3.343-0.477 4.5-1.253m0-13C13.161 5.477 14.754 5 16.5 5c1.747 0 3.343 0.477 4.5 1.253v13C19.839 18.477 18.247 18 16.5 18c-1.746 0-3.343 0.477-4.5 1.253"
              />
            </svg>
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">Service management</h2>
          <p className="mt-1 text-sm text-slate-500">Create, edit, and delete services.</p>
        </Link>

        <Link
          href="/admin/bookings"
          className="card p-6 text-center hover:-translate-y-0.5 transition-transform"
        >
          <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center mx-auto">
            <svg
              className="w-6 h-6 text-emerald-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">Booking management</h2>
          <p className="mt-1 text-sm text-slate-500">Review and update all bookings.</p>
        </Link>

        <Link
          href="/my-bookings"
          className="card p-6 text-center hover:-translate-y-0.5 transition-transform"
        >
          <div className="w-12 h-12 rounded-full bg-violet-100 flex items-center justify-center mx-auto">
            <svg
              className="w-6 h-6 text-violet-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">Customer bookings</h2>
          <p className="mt-1 text-sm text-slate-500">View all customer bookings and statuses.</p>
        </Link>
      </div>
    </div>
  );
}

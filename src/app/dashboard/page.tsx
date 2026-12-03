'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { RequireAuth } from '@/components/ui/RequireAuth';
import { useAuth } from '@/platform/auth/AuthContext';
import { Button } from '@/components/ui/Button';

export default function DashboardPage() {
  const { status, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // The user route only handles sign-in state, not role.
    if (status !== 'authenticated') {
      router.replace('/login');
      return;
    }

    // The admin route is role-governed: admin sessions stay here, everyone
    // else is redirected to the homepage.
    if (user?.role === 'ADMIN') {
      router.replace('/admin');
    }
  }, [status, user, router]);

  if (status !== 'authenticated') {
    return null;
  }

  return (
    <RequireAuth allowedRoles="CUSTOMER">
      <div className="page-content">
        <h1 className="page-title">
          Welcome back, {user?.full_name ?? 'there'}!
        </h1>
        <p className="page-description">
          You are logged in as a customer. Here&apos;s what you can do:
        </p>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <a
            href="/my-bookings"
            className="card p-6 text-center hover:-translate-y-0.5 transition-transform"
          >
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mx-auto">
              <svg
                className="w-6 h-6 text-blue-600"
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
            <h2 className="mt-4 text-lg font-semibold text-slate-900">My Bookings</h2>
            <p className="mt-1 text-sm text-slate-500">
              View and manage the appointments you have made.
            </p>
          </a>

          <Button
            as="a"
            href="/services"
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
                  d="M12 6.253v13m0-13C10.839 5.477 9.246 5 7.5 5S4.161 5.477 3 6.253v13C4.161 18.477 5.754 18 7.5 18s3.343-0.477 4.5 1.253v13C19.839 18.477 18.247 18 16.5 18c-1.746 0-3.343 0.477-4.5 1.253"
                />
              </svg>
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900">Browse Services</h2>
            <p className="mt-1 text-sm text-slate-500">
              Find and book your next service.
            </p>
          </Button>
        </div>
      </div>
    </RequireAuth>
  );
}

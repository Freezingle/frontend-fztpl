'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

interface NavItem {
  label: string;
  href: string;
  role?: 'customer' | 'admin';
}

const customerItems: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Services', href: '/services' },
  { label: 'My Bookings', href: '/my-bookings' },
];

const adminItems: NavItem[] = [
  { label: 'Dashboard', href: '/admin' },
  { label: 'Services', href: '/admin/services' },
  { label: 'Bookings', href: '/admin/bookings' },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, status, logout } = useAuth();
  const [loggedOut, setLoggedOut] = useState(false);

  useEffect(() => {
    if (loggedOut) {
      const t = setTimeout(() => setLoggedOut(false), 2000);
      return () => clearTimeout(t);
    }
  }, [loggedOut]);

  const isCustomer = status === 'authenticated' && user?.role === 'CUSTOMER';
  const isAdmin = status === 'authenticated' && user?.role === 'ADMIN';
  const navItems = isAdmin ? adminItems : isCustomer ? customerItems : [];

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <header className="sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 text-lg font-bold tracking-tight">
            <span className="text-2xl">◈</span>
            <span className="text-brand-600">Frotnnedn</span>
          </Link>

          <nav className="flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  pathname === item.href
                    ? 'bg-transparent-50 text-brand-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            {status === 'authenticated' && (
              <>
                <span className="max-w-[180px] truncate text-sm font-semibold text-slate-700">
                  {user?.full_name ?? user?.email}
                </span>
                <button
                  className="px-3 py-2 rounded-lg text-sm font-semibold text-scarlet-600 bg-scarlet-50 border border-scarlet-200/60 hover:bg-scarlet-100 transition-colors"
                  onClick={() => {
                    logout();
                    setLoggedOut(true);
                  }}
                >
                  Log out
                </button>
              </>
            )}
            {status === 'unauthenticated' && (
              <Link
                href="/login"
                className="px-3.5 py-2 rounded-lg text-sm font-semibold text-white bg-transparent-600 hover:bg-transparent-700 transition-colors"
              >
                Log in
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        {children}
      </main>

      {loggedOut && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
          <div className="bg-white rounded-xl p-6 shadow-lg text-center">
            <p className="text-lg font-semibold text-slate-800">You have been logged out.</p>
            <p className="text-sm text-slate-500 mt-1">See you soon!</p>
          </div>
        </div>
      )}
    </div>
  );
}

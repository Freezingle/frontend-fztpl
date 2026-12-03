
'use client';

import { ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/platform/auth/AuthContext';
import { Spinner } from '@/components/ui/Spinner';

interface RequireAuthProps {
  children: ReactNode;
  fallback?: ReactNode;
  allowedRoles?: 'CUSTOMER' | 'ADMIN' | 'any';
  loading?: ReactNode;
}

export function RequireAuth({
  children,
  fallback,
  allowedRoles = 'any',
  loading = <Spinner />,
}: RequireAuthProps) {
  const { user, status } = useAuth();
  const router = useRouter();

  const isAuthenticated = status === 'authenticated';

  const hasValidRole =
    user?.role === 'ADMIN' || user?.role === 'CUSTOMER';

  const isAuthorized =
    allowedRoles === 'any' ||
    (hasValidRole && user?.role === allowedRoles);

  useEffect(() => {
    // Wait until authentication verification is complete.
    if (status === 'loading') {
      return;
    }

    // No valid session: redirect to login.
    if (status === 'unauthenticated') {
      router.replace('/login');
      return;
    }

    // Authenticated, but missing an expected role or lacking permission.
    if (isAuthenticated && !isAuthorized) {
      router.replace('/');
    }
  }, [status, isAuthenticated, isAuthorized, router]);

  // Authentication is still being restored or verified.
  if (status === 'loading') {
    return <>{loading}</>;
  }

  // User is not authenticated.
  if (status === 'unauthenticated') {
    return <>{fallback ?? null}</>;
  }

  // User has an invalid role or insufficient permissions.
  if (!isAuthorized) {
    return null;
  }

  return <>{children}</>;
}

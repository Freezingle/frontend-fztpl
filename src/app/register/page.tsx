
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/platform/auth/AuthContext';
import { Input } from '@/components/ui/Input';
import { Alert } from '@/components/ui/Alert';
import Link from 'next/link';

export default function RegisterPage() {
  const router = useRouter();
  const { status, user, register } = useAuth();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === 'authenticated' || (status === 'loading' && user)) {
      router.replace('/');
    }
  }, [status, user, router]);

  const validate = () => {
    const next: Record<string, string> = {};

    if (!form.email.trim()) {
      next.email = 'Email is required.';
    } else if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      next.email = 'Email is invalid.';
    }

    if (!form.password) {
      next.password = 'Password is required.';
    } else if (form.password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }

    if (!form.confirmPassword) {
      next.confirmPassword = 'Please confirm your password.';
    } else if (form.password !== form.confirmPassword) {
      next.confirmPassword = 'Passwords do not match.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (loading || !validate()) return;

    setError(null);
    setLoading(true);

    try {
      const success = await register(
        form.email,
        form.password,
        form.fullName.trim() || undefined
      );

      if (success) {
        router.replace('/');
        router.refresh();
      } else {
        setError('Registration failed. The email may already be registered.');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex flex-col justify-center px-4 py-16 sm:px-6 lg:px-8">

      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-50 via-white to-white" />
        <div className="absolute right-0 top-0 h-[400px] w-[400px] rounded-full bg-sky-100/40 blur-3xl" />
        <div className="absolute bottom-0 left-0 h-[300px] w-[300px] rounded-full bg-sky-50/40 blur-3xl" />
      </div>

      <div className="mx-auto w-full max-w-md">
        <div className="card p-8 sm:p-10">

          <div className="text-center">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Create an account
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Register to book services and manage your profile.
            </p>
          </div>

          {error && (
            <Alert
              variant="error"
              message={error}
              className="mt-4"
            />
          )}

          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-6 space-y-4"
          >

            <div>
              <Input
                id="fullName"
                type="text"
                autoComplete="name"
                placeholder="John Doe"
                value={form.fullName}
                onChange={(e) =>
                  setForm({ ...form, fullName: e.target.value })
                }
                disabled={loading}
                className="form-input"
              />
            </div>

            <div>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) =>
                  setForm({ ...form, email: e.target.value })
                }
                disabled={loading}
                className={`form-input ${
                  errors.email ? 'border-red-400 focus:ring-red-400' : ''
                }`}
              />

              {errors.email && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                placeholder="At least 6 characters"
                value={form.password}
                onChange={(e) =>
                  setForm({ ...form, password: e.target.value })
                }
                disabled={loading}
                className={`form-input ${
                  errors.password ? 'border-red-400 focus:ring-red-400' : ''
                }`}
              />

              {errors.password && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.password}
                </p>
              )}
            </div>

            <div>
              <Input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                placeholder="Re-enter your password"
                value={form.confirmPassword}
                onChange={(e) =>
                  setForm({ ...form, confirmPassword: e.target.value })
                }
                disabled={loading}
                className={`form-input ${
                  errors.confirmPassword
                    ? 'border-red-400 focus:ring-red-400'
                    : ''
                }`}
              />

              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="text-base font-semibold text-blue-600 hover:text-blue-800 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? 'Creating account...' : 'REGISTER'}
              </button>
            </div>

          </form>

          <p className="mt-5 text-center text-sm text-slate-500">
            Already have an account?{' '}
            <Link
              href="/login"
              className="font-semibold text-brand-600 hover:underline"
            >
              Log in
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
}

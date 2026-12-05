'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { ApiError } from '@/lib/api';
import type { SubscriptionTier } from '@/lib/types';

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { registerRestaurant } = useAuth();

  const initialPlan = (searchParams.get('plan')?.toUpperCase() ||
    'STARTER') as SubscriptionTier;

  const [restaurantName, setRestaurantName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [planTier, setPlanTier] = useState<SubscriptionTier>(
    ['STARTER', 'PRO', 'ENTERPRISE'].includes(initialPlan)
      ? initialPlan
      : 'STARTER',
  );
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const p = searchParams.get('plan')?.toUpperCase();
    if (p === 'STARTER' || p === 'PRO' || p === 'ENTERPRISE') {
      setPlanTier(p);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await registerRestaurant({
        restaurantName: restaurantName.trim(),
        address: address.trim(),
        phone: phone.trim(),
        ownerName: ownerName.trim(),
        email: email.trim(),
        password,
        planTier,
      });
      router.replace('/dashboard');
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Registration failed. Please verify backend connectivity.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-canvas px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-lg rounded-2xl border border-hairline bg-card p-6 sm:p-8">
        <Link href="/" className="inline-flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent font-display text-sm font-bold text-accent-ink">
            DF
          </span>
          <span className="font-display text-lg font-bold">DineFlow</span>
        </Link>

        <h1 className="mt-6 font-display text-2xl font-bold tracking-tight">
          Register your restaurant
        </h1>
        <p className="mt-1 text-sm text-muted">
          Includes a 14-day free trial with instant QR menu and ERP access.
        </p>

        {error ? (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-sm text-danger"
          >
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="df-field sm:col-span-2">
              <label
                htmlFor="restaurantName"
                className="mb-1.5 block text-sm font-medium"
              >
                Restaurant Name
              </label>
              <input
                id="restaurantName"
                name="restaurantName"
                type="text"
                required
                enterKeyHint="next"
                value={restaurantName}
                onChange={(e) => setRestaurantName(e.target.value)}
                placeholder="Bistro Saffron"
                className="df-input"
              />
            </div>

            <div className="df-field sm:col-span-2">
              <label
                htmlFor="address"
                className="mb-1.5 block text-sm font-medium"
              >
                Street Address
              </label>
              <input
                id="address"
                name="address"
                type="text"
                required
                autoComplete="street-address"
                enterKeyHint="next"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House 12, Road 11, Banani, Dhaka"
                className="df-input"
              />
            </div>

            <div className="df-field">
              <label
                htmlFor="phone"
                className="mb-1.5 block text-sm font-medium"
              >
                Contact Phone
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                required
                autoComplete="tel"
                enterKeyHint="next"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+8801712345678"
                className="df-input"
              />
            </div>

            <div className="df-field">
              <label
                htmlFor="planTier"
                className="mb-1.5 block text-sm font-medium"
              >
                Trial Plan
              </label>
              <select
                id="planTier"
                name="planTier"
                value={planTier}
                onChange={(e) =>
                  setPlanTier(e.target.value as SubscriptionTier)
                }
                className="df-input"
              >
                <option value="STARTER">Starter ($29/mo)</option>
                <option value="PRO">Pro ($79/mo)</option>
                <option value="ENTERPRISE">Enterprise ($199/mo)</option>
              </select>
            </div>

            <div className="df-field sm:col-span-2">
              <label
                htmlFor="ownerName"
                className="mb-1.5 block text-sm font-medium"
              >
                Owner Full Name
              </label>
              <input
                id="ownerName"
                name="ownerName"
                type="text"
                required
                autoComplete="name"
                enterKeyHint="next"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="Ayan Chowdhury"
                className="df-input"
              />
            </div>

            <div className="df-field sm:col-span-2">
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-medium"
              >
                Owner Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="username"
                spellCheck={false}
                enterKeyHint="next"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@bistrosaffron.com"
                className="df-input"
              />
              <p className="df-error-msg">Enter a valid email address.</p>
            </div>

            <div className="df-field sm:col-span-2">
              <label
                htmlFor="new-password"
                className="mb-1.5 block text-sm font-medium"
              >
                Password (min 6 characters)
              </label>
              <div className="relative">
                <input
                  id="new-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  enterKeyHint="done"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="df-input pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-muted hover:text-ink"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              <p className="df-error-msg">
                Password must be at least 6 characters.
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-accent-ink transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {submitting ? 'Creating workspace...' : 'Create Account'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Already registered?{' '}
          <Link
            href="/login"
            className="font-semibold text-accent hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-canvas text-sm text-muted">
          Loading registration form...
        </div>
      }
    >
      <RegisterFormContent />
    </Suspense>
  );
}

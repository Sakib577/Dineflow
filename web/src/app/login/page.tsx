'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import {
  getHomePathForRole,
  useAuth,
} from '@/components/providers/AuthProvider';
import { ApiError } from '@/lib/api';

function LoginFormContent() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const user = await login(email.trim(), password);
      router.replace(getHomePathForRole(user.role));
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unable to reach server. Ensure the backend API is running.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-canvas px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-md rounded-2xl border border-hairline bg-card p-6 sm:p-8">
        <Link href="/" className="inline-flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent font-display text-sm font-bold text-accent-ink">
            DF
          </span>
          <span className="font-display text-lg font-bold">DineFlow</span>
        </Link>

        <h1 className="mt-6 font-display text-2xl font-bold tracking-tight">
          Sign in to your workspace
        </h1>
        <p className="mt-1 text-sm text-muted">
          Access your restaurant ERP dashboard or Super Admin console.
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
          <div className="df-field">
            <label
              htmlFor="email"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Work Email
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
              placeholder="owner@spicecrust.com"
              className="df-input"
            />
            <p className="df-error-msg">
              Please enter a valid email address.
            </p>
          </div>

          <div className="df-field">
            <label
              htmlFor="password"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                enterKeyHint="done"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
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
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-accent-ink transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {/* Quick Demo Credentials */}
        <div className="mt-6 border-t border-hairline pt-4">
          <p className="text-xs font-medium text-muted">Demo accounts:</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fillDemo('owner@spicecrust.com', 'Demo@123')}
              className="rounded-md border border-hairline bg-surface px-2.5 py-1 font-mono text-xs text-ink hover:border-accent"
            >
              Restaurant Owner
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@dineflow.com', 'Admin@123')}
              className="rounded-md border border-hairline bg-surface px-2.5 py-1 font-mono text-xs text-ink hover:border-accent"
            >
              Super Admin
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-muted">
          New restaurant?{' '}
          <Link
            href="/register"
            className="font-semibold text-accent hover:underline"
          >
            Start 14-day free trial
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-canvas text-sm text-muted">
          Loading sign-in form...
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}

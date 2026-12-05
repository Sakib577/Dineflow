'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  CreditCard,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  QrCode,
  Receipt,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { SkeletonBlock, StatusBadge } from '@/components/ui/StatePrimitives';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/menu', label: 'Menu & Items', icon: UtensilsCrossed },
  { href: '/dashboard/tables', label: 'Tables & QR', icon: QrCode },
  { href: '/dashboard/staff', label: 'Staff', icon: Users },
  { href: '/dashboard/finance', label: 'Finance & Z-Report', icon: Receipt },
  { href: '/dashboard/subscription', label: 'Subscription', icon: CreditCard },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, restaurant, loading, logout } = useAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (user.role === 'SUPER_ADMIN') {
      router.replace('/admin');
    } else if (user.role !== 'OWNER' && user.role !== 'MANAGER') {
      router.replace('/login');
    }
  }, [user, loading, router]);

  if (loading || !user || (user.role !== 'OWNER' && user.role !== 'MANAGER')) {
    return (
      <div className="mx-auto max-w-6xl space-y-4 px-4 py-10">
        <SkeletonBlock className="h-14 w-full" />
        <div className="grid gap-4 md:grid-cols-4">
          <SkeletonBlock className="h-28 w-full" />
          <SkeletonBlock className="h-28 w-full" />
          <SkeletonBlock className="h-28 w-full" />
          <SkeletonBlock className="h-28 w-full" />
        </div>
      </div>
    );
  }

  const isExpiredOrPastDue =
    restaurant &&
    (restaurant.subscriptionStatus === 'PAST_DUE' ||
      restaurant.subscriptionStatus === 'SUSPENDED' ||
      new Date(restaurant.subscriptionEndsAt).getTime() < Date.now());

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Mobile Header */}
      <header className="no-print flex items-center justify-between border-b border-hairline bg-card px-4 py-3 lg:hidden">
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-accent font-display text-xs font-bold text-accent-ink">
            DF
          </span>
          <span className="font-display text-base font-bold">
            {restaurant?.name || 'DineFlow'}
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileNavOpen((o) => !o)}
          aria-label="Toggle navigation menu"
          className="rounded-lg border border-hairline bg-surface p-2"
        >
          {mobileNavOpen ? (
            <X className="h-4 w-4" />
          ) : (
            <Menu className="h-4 w-4" />
          )}
        </button>
      </header>

      <div className="mx-auto flex max-w-7xl">
        {/* Sticky Sidebar */}
        <aside
          className={`no-print fixed inset-y-0 left-0 z-30 w-64 shrink-0 border-r border-hairline bg-card p-4 transition-transform lg:sticky lg:top-0 lg:flex lg:h-screen lg:translate-x-0 lg:flex-col lg:justify-between ${
            mobileNavOpen ? 'flex flex-col justify-between translate-x-0' : '-translate-x-full'
          }`}
        >
          <div>
            <div className="flex items-center justify-between border-b border-hairline pb-4">
              <div>
                <p className="font-display text-base font-bold tracking-tight">
                  {restaurant?.name || 'Restaurant ERP'}
                </p>
                <p className="mt-0.5 font-mono text-xs text-muted">
                  {user.name} · {user.role}
                </p>
              </div>
            </div>

            <nav className="mt-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === '/dashboard'
                    ? pathname === '/dashboard'
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileNavOpen(false)}
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-accent-soft text-accent'
                        : 'text-muted hover:bg-surface hover:text-ink'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="space-y-3 border-t border-hairline pt-4">
            {restaurant ? (
              <div className="rounded-xl border border-hairline bg-surface p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold">
                    {restaurant.plan?.name} Plan
                  </span>
                  <StatusBadge
                    label={restaurant.subscriptionStatus}
                    tone={isExpiredOrPastDue ? 'danger' : 'success'}
                  />
                </div>
                <Link
                  href={`/${restaurant.slug}/menu`}
                  target="_blank"
                  className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                >
                  Open Live QR Menu
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => {
                logout();
                router.replace('/login');
              }}
              className="flex w-full items-center gap-2 rounded-lg border border-hairline bg-surface px-3 py-2 text-sm font-medium text-ink hover:border-danger/50 hover:text-danger"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-8">
          {isExpiredOrPastDue ? (
            <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm">
              <span>
                Your subscription is{' '}
                <strong>{restaurant?.subscriptionStatus}</strong>. Read access
                remains open; renew to enable menu, table, and order edits.
              </span>
              <Link
                href="/dashboard/subscription"
                className="rounded-lg bg-accent px-3.5 py-1.5 text-xs font-semibold text-accent-ink"
              >
                Renew Subscription
              </Link>
            </div>
          ) : null}
          {children}
        </main>
      </div>
    </div>
  );
}

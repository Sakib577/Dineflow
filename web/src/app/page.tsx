'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  ChefHat,
  CreditCard,
  QrCode,
  Receipt,
  ShieldCheck,
} from 'lucide-react';
import { apiRequest } from '@/lib/api';
import type { SubscriptionPlan } from '@/lib/types';

const FALLBACK_PLANS: SubscriptionPlan[] = [
  {
    id: 'starter',
    tier: 'STARTER',
    name: 'Starter',
    monthlyPrice: 29,
    maxTables: 10,
    maxStaff: 5,
    commissionRate: 3,
    features: {
      pos: true,
      qrMenu: true,
      kds: false,
      waiterApp: false,
      riderApp: false,
      advancedAnalytics: false,
    },
  },
  {
    id: 'pro',
    tier: 'PRO',
    name: 'Pro',
    monthlyPrice: 79,
    maxTables: 35,
    maxStaff: 20,
    commissionRate: 2,
    features: {
      pos: true,
      qrMenu: true,
      kds: true,
      waiterApp: true,
      riderApp: true,
      advancedAnalytics: false,
    },
  },
  {
    id: 'enterprise',
    tier: 'ENTERPRISE',
    name: 'Enterprise',
    monthlyPrice: 199,
    maxTables: 9999,
    maxStaff: 9999,
    commissionRate: 1,
    features: {
      pos: true,
      qrMenu: true,
      kds: true,
      waiterApp: true,
      riderApp: true,
      advancedAnalytics: true,
    },
  },
];

const WORKFLOW_STAGES = [
  {
    step: '01',
    title: 'Table QR Ordering',
    body: 'Diners scan a table-bound QR token, customize variants and addons, and pay by cash or online checkout without installing an app.',
    icon: QrCode,
  },
  {
    step: '02',
    title: 'Kitchen Display Sync',
    body: 'Orders arrive on the kitchen board over WebSockets in milliseconds, complete with prep timers and item-level strike-through.',
    icon: ChefHat,
  },
  {
    step: '03',
    title: 'Offline-Ready POS & Z-Reports',
    body: 'Cashiers ring up dine-in or takeaway tickets, print 80mm thermal receipts, and reconcile daily VAT, COGS, and net profit.',
    icon: Receipt,
  },
  {
    step: '04',
    title: 'Rider Dispatch & OTP',
    body: 'Assign delivery riders directly from active tickets and confirm doorstep cash collection with a 4-digit customer OTP.',
    icon: ShieldCheck,
  },
];

export default function LandingPage() {
  const [plans, setPlans] = useState<SubscriptionPlan[]>(FALLBACK_PLANS);

  useEffect(() => {
    apiRequest<SubscriptionPlan[]>('/public/plans', { auth: false })
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setPlans(data);
        }
      })
      .catch(() => {
        // Keep static fallback when backend is offline
      });
  }, []);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-hairline bg-canvas/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent font-display text-sm font-bold text-accent-ink">
              DF
            </span>
            <span className="font-display text-lg font-bold tracking-tight">
              DineFlow
            </span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/spice-crust/menu"
              className="hidden rounded-lg px-3 py-1.5 text-sm font-medium text-muted transition-colors hover:text-ink sm:inline-block"
            >
              Demo QR Menu
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-hairline bg-card px-3.5 py-1.5 text-sm font-medium text-ink transition-colors hover:bg-surface"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-1.5 text-sm font-semibold text-accent-ink transition-opacity hover:opacity-90"
            >
              Start Trial
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </nav>
        </div>
      </header>

      {/* Asymmetric 55/45 Hero */}
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-20">
        <div className="lg:col-span-7">
          <p className="inline-flex items-center gap-2 rounded-full border border-hairline bg-surface px-3 py-1 font-mono text-xs uppercase tracking-wider text-muted">
            Multi-Tenant Restaurant &amp; Cloud Kitchen Platform
          </p>
          <h1 className="mt-5 font-display text-4xl font-bold leading-[1.08] tracking-[-0.03em] text-ink sm:text-5xl">
            Run dining rooms, kitchens, and delivery riders from one ledger.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Unify QR table ordering, kitchen prep timers, offline-capable POS
            billing, and end-of-day Z-reports—built for single outlets and
            multi-brand hospitality operators.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-accent-ink transition-opacity hover:opacity-90"
            >
              Start 14-Day Free Trial
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/spice-crust/menu"
              className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-card px-5 py-3 text-sm font-medium text-ink transition-colors hover:bg-surface"
            >
              <QrCode className="h-4 w-4 text-accent" />
              Open Live Demo Menu
            </Link>
          </div>
        </div>

        {/* Tactile Operational Snapshot Panel */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-hairline bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-hairline pb-3">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-muted">
                  Live Service Floor
                </p>
                <p className="font-display text-base font-semibold">
                  Spice &amp; Crust — Dinner Shift
                </p>
              </div>
              <span className="rounded-md border border-success/30 bg-success/10 px-2 py-0.5 font-mono text-xs font-medium text-success">
                WS CONNECTED
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {[
                {
                  ticket: 'ORD-4821',
                  source: 'Table T-04 · Dine-In',
                  items: '2x Pepperoni Diavola, 1x Burrata',
                  state: 'COOKING · 06:14',
                },
                {
                  ticket: 'ORD-4822',
                  source: 'Banani Rd 11 · Delivery',
                  items: '1x Chargrilled Ribeye, 2x Lemonade',
                  state: 'OTP 4910',
                },
                {
                  ticket: 'POS-4823',
                  source: 'Counter · Takeaway',
                  items: '1x Wild Mushroom Pizza',
                  state: 'READY',
                },
              ].map((row) => (
                <div
                  key={row.ticket}
                  className="flex items-start justify-between gap-3 rounded-xl border border-hairline bg-surface px-3.5 py-2.5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-ink">
                        {row.ticket}
                      </span>
                      <span className="text-xs text-muted">{row.source}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-muted">{row.items}</p>
                  </div>
                  <span className="shrink-0 rounded border border-accent/30 bg-accent-soft px-2 py-0.5 font-mono text-[11px] font-medium text-accent">
                    {row.state}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-hairline pt-3 text-center">
              <div>
                <p className="text-[11px] text-muted">Active Tables</p>
                <p className="font-mono text-sm font-semibold tabular-nums">
                  6 / 8
                </p>
              </div>
              <div>
                <p className="text-[11px] text-muted">Shift Revenue</p>
                <p className="font-mono text-sm font-semibold tabular-nums">
                  ৳ 28,450
                </p>
              </div>
              <div>
                <p className="text-[11px] text-muted">VAT Collected</p>
                <p className="font-mono text-sm font-semibold tabular-nums">
                  ৳ 1,355
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Hairline Operations Walkthrough */}
      <section className="border-y border-hairline bg-surface py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Every role stays on the same clock
            </h2>
            <p className="mt-2 text-sm text-muted sm:text-base">
              Server-side financial calculations, strict tenant isolation, and
              role-focused workflows for owners, cashiers, chefs, waiters, and
              riders.
            </p>
          </div>

          <div className="mt-10 divide-y divide-hairline rounded-2xl border border-hairline bg-card">
            {WORKFLOW_STAGES.map((stage) => {
              const Icon = stage.icon;
              return (
                <div
                  key={stage.step}
                  className="grid gap-4 p-6 md:grid-cols-12 md:items-center"
                >
                  <div className="flex items-center gap-3 md:col-span-4">
                    <span className="font-mono text-xs font-semibold text-accent">
                      {stage.step}
                    </span>
                    <Icon className="h-5 w-5 text-ink" />
                    <h3 className="font-display text-base font-semibold">
                      {stage.title}
                    </h3>
                  </div>
                  <p className="text-sm leading-relaxed text-muted md:col-span-8">
                    {stage.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SaaS Pricing Section */}
      <section id="pricing" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Transparent monthly plans
            </h2>
            <p className="mt-2 text-sm text-muted sm:text-base">
              Every account starts with a 14-day free trial. Upgrade or switch
              tiers anytime.
            </p>
          </div>
          <div className="flex items-center gap-2 font-mono text-xs text-muted">
            <CreditCard className="h-4 w-4 text-accent" />
            SSLCommerz &amp; Stripe supported
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {plans.map((plan) => {
            const isPro = plan.tier === 'PRO';
            const featuresList = [
              plan.maxTables >= 9999
                ? 'Unlimited dining tables'
                : `Up to ${plan.maxTables} tables`,
              plan.maxStaff >= 9999
                ? 'Unlimited staff accounts'
                : `Up to ${plan.maxStaff} staff accounts`,
              `${Number(plan.commissionRate)}% online order commission`,
              'POS Terminal & QR Table Menu',
              plan.features?.kds ? 'Kitchen Display System (KDS)' : null,
              plan.features?.waiterApp ? 'Mobile Waiter & Rider Apps' : null,
              plan.features?.advancedAnalytics
                ? 'Advanced P&L & COGS Analytics'
                : null,
            ].filter(Boolean) as string[];

            return (
              <div
                key={plan.id}
                className={`flex flex-col justify-between rounded-2xl border p-6 ${
                  isPro
                    ? 'border-accent bg-card ring-1 ring-accent/30'
                    : 'border-hairline bg-card'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xl font-bold">
                      {plan.name}
                    </h3>
                    {isPro ? (
                      <span className="rounded-md bg-accent-soft px-2.5 py-0.5 font-mono text-xs font-semibold text-accent">
                        MOST POPULAR
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="font-display text-4xl font-bold tabular-nums">
                      ${Number(plan.monthlyPrice)}
                    </span>
                    <span className="text-sm text-muted">/month</span>
                  </div>

                  <ul className="mt-6 space-y-2.5 border-t border-hairline pt-5 text-sm">
                    {featuresList.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                        <span className="text-ink">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={`/register?plan=${plan.tier}`}
                  className={`mt-8 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-opacity hover:opacity-90 ${
                    isPro
                      ? 'bg-accent text-accent-ink'
                      : 'border border-hairline bg-surface text-ink hover:bg-canvas'
                  }`}
                >
                  Choose {plan.name}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      <footer className="border-t border-hairline bg-surface py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 text-xs text-muted sm:px-6">
          <span>DineFlow — Multi-Tenant Restaurant &amp; Cloud Kitchen Platform</span>
          <div className="flex items-center gap-4">
            <Link href="/login" className="hover:text-ink">
              Staff &amp; Owner Sign In
            </Link>
            <Link href="/spice-crust/menu" className="hover:text-ink">
              Spice &amp; Crust Demo
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

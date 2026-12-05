'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Check, CreditCard } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import {
  ErrorBanner,
  SkeletonBlock,
  StatusBadge,
} from '@/components/ui/StatePrimitives';
import { ApiError, apiRequest } from '@/lib/api';
import type {
  StaffMember,
  SubscriptionPlan,
  SubscriptionTier,
  TableRecord,
} from '@/lib/types';

function SubscriptionContent() {
  const { restaurant, refreshProfile } = useAuth();
  const searchParams = useSearchParams();

  const sessionParam = searchParams.get('session');
  const gatewayParam = searchParams.get('gateway');
  const tierParam = searchParams.get('tier');

  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [tableCount, setTableCount] = useState(0);
  const [staffCount, setStaffCount] = useState(0);
  const [gateway, setGateway] = useState<'SSLCOMMERZ' | 'STRIPE'>('STRIPE');
  const [loading, setLoading] = useState(true);
  const [processingTier, setProcessingTier] = useState<string | null>(null);
  const [confirmingSandbox, setConfirmingSandbox] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [planData, tablesData, staffData] = await Promise.all([
        apiRequest<SubscriptionPlan[]>('/public/plans', { auth: false }),
        apiRequest<TableRecord[]>('/tenant/tables'),
        apiRequest<StaffMember[]>('/tenant/staff'),
      ]);
      setPlans(planData);
      setTableCount(tablesData.length);
      setStaffCount(staffData.length);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Failed to load subscription details.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCheckout = async (planTier: SubscriptionTier) => {
    setProcessingTier(planTier);
    setError(null);
    try {
      const res = await apiRequest<{ paymentUrl: string }>(
        '/payments/initiate-subscription',
        {
          method: 'POST',
          body: JSON.stringify({ planTier, gateway }),
        },
      );
      window.location.href = res.paymentUrl;
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to initiate subscription payment.',
      );
    } finally {
      setProcessingTier(null);
    }
  };

  const handleConfirmSandbox = async () => {
    if (!sessionParam || !gatewayParam) return;
    setConfirmingSandbox(true);
    setError(null);
    try {
      await apiRequest(`/payments/webhook/${gatewayParam}`, {
        method: 'POST',
        auth: false,
        body: JSON.stringify({
          gatewayTrxId: sessionParam,
          status: 'PAID',
          planTier: tierParam || undefined,
        }),
      });
      await refreshProfile();
      setSuccessMsg(
        `Subscription renewed${tierParam ? ` on ${tierParam} plan` : ''}!`,
      );
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Webhook confirmation failed.',
      );
    } finally {
      setConfirmingSandbox(false);
    }
  };

  if (loading || !restaurant) {
    return (
      <div className="space-y-4">
        <SkeletonBlock className="h-32" />
        <div className="grid gap-4 md:grid-cols-3">
          <SkeletonBlock className="h-60" />
          <SkeletonBlock className="h-60" />
          <SkeletonBlock className="h-60" />
        </div>
      </div>
    );
  }

  const maxTables = restaurant.plan.maxTables;
  const maxStaff = restaurant.plan.maxStaff;
  const tablePct = Math.min(100, Math.round((tableCount / maxTables) * 100));
  const staffPct = Math.min(100, Math.round((staffCount / maxStaff) * 100));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">
          Subscription &amp; Plan Limits
        </h1>
        <p className="text-sm text-muted">
          Manage your monthly DineFlow tier, usage quotas, and gateway billing.
        </p>
      </div>

      {error ? <ErrorBanner message={error} onRetry={loadData} /> : null}

      {successMsg ? (
        <div className="rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm font-medium text-success">
          {successMsg}
        </div>
      ) : null}

      {sessionParam && gatewayParam && !successMsg ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent/40 bg-accent-soft p-4">
          <div>
            <p className="text-sm font-semibold">
              Sandbox Subscription Checkout ({gatewayParam.toUpperCase()})
            </p>
            <p className="font-mono text-xs text-muted">{sessionParam}</p>
          </div>
          <button
            type="button"
            disabled={confirmingSandbox}
            onClick={handleConfirmSandbox}
            className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-ink"
          >
            {confirmingSandbox
              ? 'Activating...'
              : 'Complete Sandbox Renewal'}
          </button>
        </div>
      ) : null}

      {/* Current Usage Card */}
      <div className="rounded-2xl border border-hairline bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
          <div>
            <p className="text-xs text-muted">Current Active Plan</p>
            <h2 className="font-display text-xl font-bold">
              {restaurant.plan.name} · ${Number(restaurant.plan.monthlyPrice)}/mo
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge
              label={restaurant.subscriptionStatus}
              tone={
                restaurant.subscriptionStatus === 'ACTIVE'
                  ? 'success'
                  : restaurant.subscriptionStatus === 'TRIAL'
                    ? 'warning'
                    : 'danger'
              }
            />
            <span className="font-mono text-xs text-muted">
              Ends {restaurant.subscriptionEndsAt.slice(0, 10)}
            </span>
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <div className="flex justify-between text-xs">
              <span className="font-medium">Dining Tables Used</span>
              <span className="font-mono font-semibold tabular-nums">
                {tableCount} / {maxTables >= 9999 ? '∞' : maxTables}
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface">
              <div
                className="h-full bg-accent"
                style={{ width: `${tablePct}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <span className="font-medium">Staff Accounts Used</span>
              <span className="font-mono font-semibold tabular-nums">
                {staffCount} / {maxStaff >= 9999 ? '∞' : maxStaff}
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface">
              <div
                className="h-full bg-accent"
                style={{ width: `${staffPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Gateway Picker + Plans */}
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">
          Upgrade or Renew Plan
        </h2>
        <div className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-surface p-1">
          <CreditCard className="ml-2 h-3.5 w-3.5 text-muted" />
          {(['STRIPE', 'SSLCOMMERZ'] as const).map((gw) => (
            <button
              key={gw}
              type="button"
              onClick={() => setGateway(gw)}
              className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold ${
                gateway === gw
                  ? 'bg-accent text-accent-ink'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {gw}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {plans.map((plan) => {
          const isCurrent = plan.tier === restaurant.plan.tier;
          return (
            <div
              key={plan.id}
              className={`flex flex-col justify-between rounded-xl border p-5 ${
                isCurrent
                  ? 'border-accent bg-card'
                  : 'border-hairline bg-card'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-bold">
                    {plan.name}
                  </h3>
                  {isCurrent ? (
                    <StatusBadge label="CURRENT" tone="warning" />
                  ) : null}
                </div>
                <p className="mt-2 font-mono text-3xl font-bold tabular-nums">
                  ${Number(plan.monthlyPrice)}
                  <span className="text-xs font-normal text-muted">/mo</span>
                </p>
                <ul className="mt-4 space-y-2 text-xs text-muted">
                  <li className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-success" />
                    {plan.maxTables >= 9999
                      ? 'Unlimited tables'
                      : `Up to ${plan.maxTables} tables`}
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-success" />
                    {plan.maxStaff >= 9999
                      ? 'Unlimited staff'
                      : `Up to ${plan.maxStaff} staff`}
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-success" />
                    {Number(plan.commissionRate)}% online commission
                  </li>
                </ul>
              </div>

              <button
                type="button"
                disabled={processingTier === plan.tier}
                onClick={() => handleCheckout(plan.tier)}
                className="mt-6 w-full rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-ink hover:opacity-90 disabled:opacity-60"
              >
                {processingTier === plan.tier
                  ? 'Redirecting...'
                  : isCurrent
                    ? `Renew ${plan.name}`
                    : `Switch to ${plan.name}`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function DashboardSubscriptionPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <SkeletonBlock className="h-32" />
          <SkeletonBlock className="h-60" />
        </div>
      }
    >
      <SubscriptionContent />
    </Suspense>
  );
}

'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { CheckCircle2, Clock, RefreshCw } from 'lucide-react';
import {
  ErrorBanner,
  SkeletonBlock,
  StatusBadge,
} from '@/components/ui/StatePrimitives';
import { ApiError, apiRequest } from '@/lib/api';
import { createRealtimeSocket } from '@/lib/socket';
import type { OrderStatus, TrackedOrder } from '@/lib/types';

const STAGES: Array<{ key: string; label: string; statuses: OrderStatus[] }> = [
  { key: 'RECEIVED', label: 'Order Received', statuses: ['PENDING'] },
  { key: 'COOKING', label: 'Preparing in Kitchen', statuses: ['COOKING'] },
  {
    key: 'READY',
    label: 'Ready / Out for Delivery',
    statuses: ['READY', 'SERVED', 'OUT_FOR_DELIVERY'],
  },
  { key: 'DONE', label: 'Completed', statuses: ['COMPLETED'] },
];

function getStageIndex(status: OrderStatus): number {
  if (status === 'CANCELLED') return -1;
  const idx = STAGES.findIndex((s) => s.statuses.includes(status));
  return idx === -1 ? 0 : idx;
}

function OrderTrackerContent() {
  const params = useParams<{ slug: string; orderId: string }>();
  const searchParams = useSearchParams();

  const slug = params.slug;
  const orderId = params.orderId;
  const sessionParam = searchParams.get('session');
  const gatewayParam = searchParams.get('gateway');

  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [confirmingPay, setConfirmingPay] = useState(false);

  const loadOrder = useCallback(async () => {
    setError(null);
    try {
      const data = await apiRequest<TrackedOrder>(
        `/public/orders/${orderId}/track`,
        { auth: false },
      );
      setOrder(data);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Unable to fetch order status.',
      );
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  useEffect(() => {
    const socket = createRealtimeSocket({ publicOrderId: orderId });
    socket.on('connect', () => setWsConnected(true));
    socket.on('disconnect', () => setWsConnected(false));
    socket.on('order:updated', () => {
      loadOrder();
    });
    return () => {
      socket.disconnect();
    };
  }, [orderId, loadOrder]);

  const handleSandboxConfirm = async () => {
    if (!sessionParam || !gatewayParam) return;
    setConfirmingPay(true);
    try {
      await apiRequest(`/payments/webhook/${gatewayParam}`, {
        method: 'POST',
        auth: false,
        body: JSON.stringify({ gatewayTrxId: sessionParam, status: 'PAID' }),
      });
      await loadOrder();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Payment confirmation failed.',
      );
    } finally {
      setConfirmingPay(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 px-4 py-10">
        <SkeletonBlock className="h-24 w-full" />
        <SkeletonBlock className="h-44 w-full" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <ErrorBanner
          message={error || 'Order not found.'}
          onRetry={loadOrder}
        />
      </div>
    );
  }

  const currency = order.restaurant.currencySymbol || '৳';
  const stageIdx = getStageIndex(order.status);

  return (
    <div className="min-h-screen bg-canvas px-4 py-8 text-ink sm:px-6">
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-hairline bg-card p-5">
          <div>
            <p className="font-mono text-xs text-muted">
              {order.restaurant.name} · {order.orderType}
              {order.table ? ` · Table ${order.table.tableNumber}` : ''}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tabular-nums">
              {order.orderNumber}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge
              label={wsConnected ? 'LIVE UPDATES' : 'POLLING READY'}
              tone={wsConnected ? 'success' : 'neutral'}
            />
            <button
              type="button"
              onClick={loadOrder}
              aria-label="Refresh order status"
              className="rounded-lg border border-hairline bg-surface p-2 text-muted hover:text-ink"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Sandbox Payment Confirmation Banner */}
        {sessionParam &&
        gatewayParam &&
        order.paymentStatus !== 'PAID' ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent/40 bg-accent-soft p-4">
            <div>
              <p className="text-sm font-semibold text-ink">
                Sandbox Checkout ({gatewayParam.toUpperCase()})
              </p>
              <p className="font-mono text-xs text-muted">{sessionParam}</p>
            </div>
            <button
              type="button"
              disabled={confirmingPay}
              onClick={handleSandboxConfirm}
              className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-ink hover:opacity-90 disabled:opacity-60"
            >
              {confirmingPay ? 'Verifying...' : 'Complete Sandbox Payment'}
            </button>
          </div>
        ) : null}

        {/* Delivery OTP Box */}
        {order.orderType === 'DELIVERY' && order.deliveryOtp ? (
          <div className="flex items-center justify-between rounded-2xl border border-accent/30 bg-card p-5">
            <div>
              <p className="text-sm font-semibold">Delivery Verification OTP</p>
              <p className="text-xs text-muted">
                Share this 4-digit code with your rider upon delivery.
              </p>
            </div>
            <span className="rounded-xl border border-hairline bg-surface px-4 py-2 font-mono text-2xl font-bold tracking-widest tabular-nums text-accent">
              {order.deliveryOtp}
            </span>
          </div>
        ) : null}

        {/* Progress Stepper */}
        <div className="rounded-2xl border border-hairline bg-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">
              Live Order Progress
            </h2>
            <span className="inline-flex items-center gap-1 font-mono text-xs text-muted">
              <Clock className="h-3.5 w-3.5" />
              Est. {order.estimatedPrepMins} mins
            </span>
          </div>

          {order.status === 'CANCELLED' ? (
            <div className="mt-4">
              <StatusBadge label="ORDER CANCELLED" tone="danger" />
            </div>
          ) : (
            <ol className="mt-5 grid gap-3 sm:grid-cols-4">
              {STAGES.map((stage, idx) => {
                const active = idx <= stageIdx;
                const current = idx === stageIdx;
                return (
                  <li
                    key={stage.key}
                    className={`rounded-xl border p-3 ${
                      current
                        ? 'border-accent bg-accent-soft'
                        : active
                          ? 'border-success/40 bg-success/10'
                          : 'border-hairline bg-surface opacity-60'
                    }`}
                  >
                    <p className="font-mono text-[11px] font-semibold">
                      0{idx + 1}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-ink">
                      {stage.label}
                    </p>
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        {/* Dish Breakdown */}
        <div className="rounded-2xl border border-hairline bg-card p-5">
          <h2 className="font-display text-base font-semibold">Order Items</h2>
          <ul className="mt-3 divide-y divide-hairline">
            {order.items.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between py-2.5 text-sm"
              >
                <div className="flex items-center gap-2.5">
                  <CheckCircle2
                    className={`h-4 w-4 ${
                      item.isPrepared ? 'text-success' : 'text-muted/40'
                    }`}
                  />
                  <div>
                    <span className="font-medium">
                      {item.quantity}x {item.itemNameSnapshot}
                    </span>
                    {item.selectedVariant ? (
                      <span className="ml-1.5 text-xs text-muted">
                        ({item.selectedVariant.name})
                      </span>
                    ) : null}
                  </div>
                </div>
                <span className="font-mono text-xs font-semibold tabular-nums">
                  {currency} {(Number(item.unitPrice) * item.quantity).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 space-y-1 border-t border-hairline pt-3 font-mono text-xs">
            <div className="flex justify-between text-muted">
              <span>Subtotal</span>
              <span>
                {currency} {order.subtotal.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-muted">
              <span>VAT</span>
              <span>
                {currency} {order.vatAmount.toFixed(2)}
              </span>
            </div>
            {order.deliveryFee > 0 ? (
              <div className="flex justify-between text-muted">
                <span>Delivery Fee</span>
                <span>
                  {currency} {order.deliveryFee.toFixed(2)}
                </span>
              </div>
            ) : null}
            <div className="flex justify-between pt-1 text-sm font-bold text-ink">
              <span>
                Total ({order.paymentMethod} · {order.paymentStatus})
              </span>
              <span>
                {currency} {order.totalAmount.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        <div className="text-center">
          <Link
            href={`/${slug}/menu`}
            className="text-sm font-semibold text-accent hover:underline"
          >
            Back to {order.restaurant.name} Menu
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function OrderTrackerPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl space-y-4 px-4 py-10">
          <SkeletonBlock className="h-24 w-full" />
          <SkeletonBlock className="h-44 w-full" />
        </div>
      }
    >
      <OrderTrackerContent />
    </Suspense>
  );
}

'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '@/components/providers/AuthProvider';
import { ResponsiveTable } from '@/components/ui/ResponsiveTable';
import {
  EmptyState,
  ErrorBanner,
  SkeletonBlock,
} from '@/components/ui/StatePrimitives';
import { ApiError, apiRequest } from '@/lib/api';
import type { TenantAnalytics } from '@/lib/types';

export default function DashboardOverviewPage() {
  const { restaurant } = useAuth();
  const currency = restaurant?.currencySymbol || '৳';

  const [range, setRange] = useState<'7d' | '30d'>('7d');
  const [data, setData] = useState<TenantAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<TenantAnalytics>(
        `/tenant/analytics?range=${range}`,
      );
      setData(res);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to load analytics.',
      );
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">
            Operations Overview
          </h1>
          <p className="text-sm text-muted">
            Daily revenue, table occupancy, and kitchen performance for{' '}
            {restaurant?.name}.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-hairline bg-surface p-1">
          {(['7d', '30d'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`rounded-md px-3 py-1 font-mono text-xs font-semibold ${
                range === r
                  ? 'bg-accent text-accent-ink'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {r === '7d' ? 'Last 7 Days' : 'Last 30 Days'}
            </button>
          ))}
        </div>
      </div>

      {error ? <ErrorBanner message={error} onRetry={loadAnalytics} /> : null}

      {loading ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <SkeletonBlock className="h-24" />
            <SkeletonBlock className="h-24" />
            <SkeletonBlock className="h-24" />
            <SkeletonBlock className="h-24" />
          </div>
          <SkeletonBlock className="h-72" />
        </div>
      ) : data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: "Today's Revenue",
                value: `${currency} ${data.todaySales.toFixed(2)}`,
              },
              {
                label: 'Estimated Net Profit',
                value: `${currency} ${data.estimatedProfit.toFixed(2)}`,
              },
              {
                label: "Today's Orders",
                value: String(data.todayOrders),
              },
              {
                label: 'Occupied Tables',
                value: String(data.activeTables),
              },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-xl border border-hairline bg-card p-4"
              >
                <p className="text-xs font-medium text-muted">{kpi.label}</p>
                <p className="mt-2 font-mono text-2xl font-bold tabular-nums">
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-xl border border-hairline bg-card p-5 lg:col-span-8">
              <h2 className="font-display text-base font-semibold">
                Revenue vs Operating Expenses ({range})
              </h2>
              {data.salesByDay.length === 0 ? (
                <div className="mt-4">
                  <EmptyState
                    title="No transactions in this range"
                    description="Orders and logged expenses will appear on this chart as service runs."
                  />
                </div>
              ) : (
                <div className="mt-4 h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.salesByDay}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
                      <XAxis dataKey="date" fontSize={12} />
                      <YAxis fontSize={12} />
                      <Tooltip />
                      <Bar
                        dataKey="sales"
                        name="Sales"
                        fill="#D97706"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar
                        dataKey="expenses"
                        name="Expenses"
                        fill="#C8372D"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-hairline bg-card p-5 lg:col-span-4">
              <h2 className="font-display text-base font-semibold">
                Order Channels
              </h2>
              {data.orderTypeBreakdown.length === 0 ? (
                <p className="mt-4 text-sm text-muted">No orders yet.</p>
              ) : (
                <ul className="mt-4 space-y-2.5">
                  {data.orderTypeBreakdown.map((row) => (
                    <li
                      key={row.type}
                      className="flex items-center justify-between rounded-lg border border-hairline bg-surface px-3 py-2 text-sm"
                    >
                      <span className="font-medium">{row.type}</span>
                      <span className="font-mono font-bold tabular-nums">
                        {row.count}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div>
            <h2 className="mb-3 font-display text-base font-semibold">
              Top 5 Selling Dishes
            </h2>
            {data.topSellingItems.length === 0 ? (
              <EmptyState
                title="No dish sales recorded"
                description="Once orders are placed via QR Menu, POS, or Waiter App, top performers will rank here."
              />
            ) : (
              <ResponsiveTable
                caption="Top 5 selling menu items"
                headers={['Rank', 'Dish Name', 'Units Sold']}
              >
                {data.topSellingItems.map((item, idx) => (
                  <tr key={item.menuItemId}>
                    <td data-label="Rank" className="font-mono text-muted">
                      #{idx + 1}
                    </td>
                    <td data-label="Dish Name" className="font-semibold">
                      {item.name}
                    </td>
                    <td
                      data-label="Units Sold"
                      className="font-mono font-bold tabular-nums"
                    >
                      {item.quantitySold}
                    </td>
                  </tr>
                ))}
              </ResponsiveTable>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}

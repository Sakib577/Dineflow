'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, Pencil, Search } from 'lucide-react';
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
import { ModalDialog } from '@/components/ui/ModalDialog';
import { ResponsiveTable } from '@/components/ui/ResponsiveTable';
import {
  EmptyState,
  ErrorBanner,
  SkeletonBlock,
  StatusBadge,
} from '@/components/ui/StatePrimitives';
import { ApiError, apiRequest, apiRequestWithMeta } from '@/lib/api';
import type {
  AdminOverview,
  Restaurant,
  SubscriptionPlan,
  SubscriptionStatus,
} from '@/lib/types';

export default function SuperAdminPage() {
  const router = useRouter();
  const { user, loading: authLoading, logout } = useAuth();

  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null);
  const [planForm, setPlanForm] = useState({
    monthlyPrice: '',
    maxTables: '',
    maxStaff: '',
    commissionRate: '',
  });
  const [savingPlan, setSavingPlan] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (user.role !== 'SUPER_ADMIN') {
      router.replace('/dashboard');
    }
  }, [authLoading, user, router]);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set('search', search.trim());
      if (statusFilter) qs.set('subscriptionStatus', statusFilter);
      qs.set('page', String(page));
      qs.set('limit', '10');

      const [ovData, restRes, planData] = await Promise.all([
        apiRequest<AdminOverview>('/admin/overview'),
        apiRequestWithMeta<Restaurant[]>(`/admin/restaurants?${qs.toString()}`),
        apiRequest<SubscriptionPlan[]>('/admin/plans'),
      ]);
      setOverview(ovData);
      setRestaurants(restRes.data);
      setTotalPages(Number(restRes.meta?.totalPages || 1));
      setPlans(planData);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Failed to load Super Admin telemetry.',
      );
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page]);

  useEffect(() => {
    if (user?.role === 'SUPER_ADMIN') {
      loadAdminData();
    }
  }, [user, loadAdminData]);

  const toggleRestaurantActive = async (rest: Restaurant) => {
    const nextActive = !rest.isActive;
    const nextStatus: SubscriptionStatus = nextActive ? 'ACTIVE' : 'SUSPENDED';
    try {
      const updated = await apiRequest<Restaurant>(
        `/admin/restaurants/${rest.id}/status`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            isActive: nextActive,
            subscriptionStatus: nextStatus,
          }),
        },
      );
      setRestaurants((prev) =>
        prev.map((r) => (r.id === rest.id ? { ...r, ...updated } : r)),
      );
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Failed to update restaurant status.',
      );
    }
  };

  const openPlanEditor = (plan: SubscriptionPlan) => {
    setEditingPlan(plan);
    setPlanForm({
      monthlyPrice: String(plan.monthlyPrice),
      maxTables: String(plan.maxTables),
      maxStaff: String(plan.maxStaff),
      commissionRate: String(plan.commissionRate),
    });
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;
    setSavingPlan(true);
    try {
      await apiRequest(`/admin/plans/${editingPlan.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          monthlyPrice: Number(planForm.monthlyPrice),
          maxTables: Number(planForm.maxTables),
          maxStaff: Number(planForm.maxStaff),
          commissionRate: Number(planForm.commissionRate),
        }),
      });
      setEditingPlan(null);
      await loadAdminData();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to update plan.',
      );
    } finally {
      setSavingPlan(false);
    }
  };

  if (authLoading || !user || user.role !== 'SUPER_ADMIN') {
    return (
      <div className="mx-auto max-w-6xl space-y-4 p-6">
        <SkeletonBlock className="h-14" />
        <SkeletonBlock className="h-48" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="border-b border-hairline bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent font-display text-sm font-bold text-accent-ink">
              DF
            </span>
            <div>
              <h1 className="font-display text-lg font-bold">
                DineFlow Super Admin
              </h1>
              <p className="font-mono text-xs text-muted">{user.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              router.push('/login');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3 py-1.5 text-xs font-semibold text-danger hover:bg-danger/10"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6">
        {error ? <ErrorBanner message={error} onRetry={loadAdminData} /> : null}

        {loading && !overview ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <SkeletonBlock className="h-24" />
            <SkeletonBlock className="h-24" />
            <SkeletonBlock className="h-24" />
            <SkeletonBlock className="h-24" />
          </div>
        ) : overview ? (
          <>
            {/* Platform KPIs */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Monthly Recurring (MRR)', value: `$${overview.mrr.toFixed(2)}` },
                {
                  label: 'Platform Commission',
                  value: `৳ ${overview.totalPlatformCommission.toFixed(2)}`,
                },
                {
                  label: 'Total Online GMV',
                  value: `৳ ${overview.totalGmv.toFixed(2)}`,
                },
                {
                  label: 'Tenants (Active / Trial)',
                  value: `${overview.totalRestaurants} (${overview.activeSubscriptions} / ${overview.trialRestaurants})`,
                },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-xl border border-hairline bg-card p-4"
                >
                  <p className="text-xs font-medium text-muted">{kpi.label}</p>
                  <p className="mt-2 font-mono text-xl font-bold tabular-nums">
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Platform Revenue Chart */}
            <div className="rounded-xl border border-hairline bg-card p-5">
              <h2 className="font-display text-base font-semibold">
                Monthly GMV &amp; Commission
              </h2>
              {overview.monthlyRevenueChart.length === 0 ? (
                <p className="mt-3 text-sm text-muted">
                  No paid gateway transactions recorded yet.
                </p>
              ) : (
                <div className="mt-4 h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={overview.monthlyRevenueChart}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
                      <XAxis dataKey="month" fontSize={12} />
                      <YAxis fontSize={12} />
                      <Tooltip />
                      <Bar dataKey="gmv" name="GMV" fill="#D97706" radius={[4, 4, 0, 0]} />
                      <Bar
                        dataKey="commission"
                        name="Commission"
                        fill="#1A7F4B"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </>
        ) : null}

        {/* Tenant Directory */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold">
              Restaurant Tenants
            </h2>
            <div className="flex flex-wrap gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => {
                    setPage(1);
                    setSearch(e.target.value);
                  }}
                  placeholder="Search restaurant..."
                  className="df-input py-1.5 pl-8 text-xs"
                />
              </div>
              <select
                aria-label="Filter by subscription status"
                value={statusFilter}
                onChange={(e) => {
                  setPage(1);
                  setStatusFilter(e.target.value);
                }}
                className="df-input w-auto py-1.5 text-xs"
              >
                <option value="">All Statuses</option>
                <option value="ACTIVE">ACTIVE</option>
                <option value="TRIAL">TRIAL</option>
                <option value="PAST_DUE">PAST_DUE</option>
                <option value="SUSPENDED">SUSPENDED</option>
              </select>
            </div>
          </div>

          {restaurants.length === 0 ? (
            <EmptyState
              title="No matching restaurants"
              description="Adjust your search or status filter."
            />
          ) : (
            <>
              <ResponsiveTable
                caption="Registered restaurant tenants"
                headers={[
                  'Restaurant',
                  'Plan',
                  'Status',
                  'Usage',
                  'Action',
                ]}
              >
                {restaurants.map((rest) => (
                  <tr key={rest.id}>
                    <td data-label="Restaurant">
                      <p className="font-semibold">{rest.name}</p>
                      <p className="font-mono text-xs text-muted">
                        /{rest.slug} · {rest.phone}
                      </p>
                    </td>
                    <td data-label="Plan" className="font-mono text-xs">
                      {rest.plan.name}
                    </td>
                    <td data-label="Status">
                      <StatusBadge
                        label={`${rest.subscriptionStatus}${rest.isActive ? '' : ' · LOCKED'}`}
                        tone={
                          rest.isActive && rest.subscriptionStatus === 'ACTIVE'
                            ? 'success'
                            : rest.subscriptionStatus === 'TRIAL'
                              ? 'warning'
                              : 'danger'
                        }
                      />
                    </td>
                    <td
                      data-label="Usage"
                      className="font-mono text-xs text-muted tabular-nums"
                    >
                      {rest._count?.tables ?? 0} tbls · {rest._count?.users ?? 0}{' '}
                      staff · {rest._count?.orders ?? 0} orders
                    </td>
                    <td data-label="Action">
                      <button
                        type="button"
                        onClick={() => toggleRestaurantActive(rest)}
                        className={`rounded-lg border px-3 py-1 text-xs font-semibold ${
                          rest.isActive
                            ? 'border-danger/40 text-danger hover:bg-danger/10'
                            : 'border-success/40 text-success hover:bg-success/10'
                        }`}
                      >
                        {rest.isActive ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </ResponsiveTable>

              {totalPages > 1 ? (
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="rounded-lg border border-hairline bg-card px-3 py-1 text-xs disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <span className="font-mono text-xs text-muted">
                    Page {page} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded-lg border border-hairline bg-card px-3 py-1 text-xs disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              ) : null}
            </>
          )}
        </section>

        {/* Subscription Plans Editor */}
        <section className="space-y-4">
          <h2 className="font-display text-lg font-bold">
            Subscription Plan Pricing &amp; Limits
          </h2>
          <ResponsiveTable
            caption="Platform subscription plans"
            headers={[
              'Tier',
              'Monthly Price',
              'Max Tables',
              'Max Staff',
              'Commission',
              'Edit',
            ]}
          >
            {plans.map((plan) => (
              <tr key={plan.id}>
                <td data-label="Tier" className="font-semibold">
                  {plan.name} ({plan.tier})
                </td>
                <td data-label="Monthly Price" className="font-mono tabular-nums">
                  ${Number(plan.monthlyPrice).toFixed(2)}
                </td>
                <td data-label="Max Tables" className="font-mono tabular-nums">
                  {plan.maxTables}
                </td>
                <td data-label="Max Staff" className="font-mono tabular-nums">
                  {plan.maxStaff}
                </td>
                <td data-label="Commission" className="font-mono tabular-nums">
                  {Number(plan.commissionRate)}%
                </td>
                <td data-label="Edit">
                  <button
                    type="button"
                    onClick={() => openPlanEditor(plan)}
                    className="inline-flex items-center gap-1 rounded border border-hairline bg-surface px-2.5 py-1 text-xs font-semibold hover:border-accent"
                  >
                    <Pencil className="h-3 w-3" />
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </ResponsiveTable>
        </section>
      </main>

      <ModalDialog
        open={Boolean(editingPlan)}
        onClose={() => setEditingPlan(null)}
        title={`Edit ${editingPlan?.name || ''} Plan`}
      >
        <form onSubmit={handleSavePlan} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="p-price" className="mb-1 block text-xs font-medium">
                Monthly Price ($)
              </label>
              <input
                id="p-price"
                type="number"
                step="0.01"
                required
                value={planForm.monthlyPrice}
                onChange={(e) =>
                  setPlanForm({ ...planForm, monthlyPrice: e.target.value })
                }
                className="df-input"
              />
            </div>
            <div>
              <label htmlFor="p-comm" className="mb-1 block text-xs font-medium">
                Commission (%)
              </label>
              <input
                id="p-comm"
                type="number"
                step="0.01"
                required
                value={planForm.commissionRate}
                onChange={(e) =>
                  setPlanForm({ ...planForm, commissionRate: e.target.value })
                }
                className="df-input"
              />
            </div>
            <div>
              <label htmlFor="p-tables" className="mb-1 block text-xs font-medium">
                Max Tables
              </label>
              <input
                id="p-tables"
                type="number"
                required
                value={planForm.maxTables}
                onChange={(e) =>
                  setPlanForm({ ...planForm, maxTables: e.target.value })
                }
                className="df-input"
              />
            </div>
            <div>
              <label htmlFor="p-staff" className="mb-1 block text-xs font-medium">
                Max Staff
              </label>
              <input
                id="p-staff"
                type="number"
                required
                value={planForm.maxStaff}
                onChange={(e) =>
                  setPlanForm({ ...planForm, maxStaff: e.target.value })
                }
                className="df-input"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={savingPlan}
            className="w-full rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-ink"
          >
            {savingPlan ? 'Saving...' : 'Save Plan Changes'}
          </button>
        </form>
      </ModalDialog>
    </div>
  );
}

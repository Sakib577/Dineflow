'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { FileCheck2, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { ResponsiveTable } from '@/components/ui/ResponsiveTable';
import {
  EmptyState,
  ErrorBanner,
  SkeletonBlock,
} from '@/components/ui/StatePrimitives';
import { ApiError, apiRequest } from '@/lib/api';
import type { DailyClosingReport, ExpenseRecord } from '@/lib/types';

export default function DashboardFinancePage() {
  const { restaurant } = useAuth();
  const currency = restaurant?.currencySymbol || '৳';

  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [reports, setReports] = useState<DailyClosingReport[]>([]);
  const [latestZReport, setLatestZReport] = useState<DailyClosingReport | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Expense form
  const [expTitle, setExpTitle] = useState('');
  const [expCategory, setExpCategory] = useState('Ingredients');
  const [expAmount, setExpAmount] = useState('');
  const [expNotes, setExpNotes] = useState('');
  const [savingExp, setSavingExp] = useState(false);

  // Z-Report generator
  const [reportDate, setReportDate] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [generatingZ, setGeneratingZ] = useState(false);

  const loadFinance = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [expData, repData] = await Promise.all([
        apiRequest<ExpenseRecord[]>('/tenant/expenses'),
        apiRequest<DailyClosingReport[]>('/tenant/daily-closing'),
      ]);
      setExpenses(expData);
      setReports(repData);
      if (repData.length > 0 && !latestZReport) {
        setLatestZReport(repData[0]);
      }
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to load finance data.',
      );
    } finally {
      setLoading(false);
    }
  }, [latestZReport]);

  useEffect(() => {
    loadFinance();
  }, [loadFinance]);

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingExp(true);
    setError(null);
    try {
      await apiRequest('/tenant/expenses', {
        method: 'POST',
        body: JSON.stringify({
          title: expTitle.trim(),
          category: expCategory,
          amount: Number(expAmount),
          notes: expNotes.trim() || undefined,
        }),
      });
      setExpTitle('');
      setExpAmount('');
      setExpNotes('');
      await loadFinance();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to log expense.',
      );
    } finally {
      setSavingExp(false);
    }
  };

  const handleDeleteExpense = async (id: string) => {
    try {
      await apiRequest(`/tenant/expenses/${id}`, { method: 'DELETE' });
      setExpenses((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to delete expense.',
      );
    }
  };

  const handleGenerateZReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneratingZ(true);
    setError(null);
    try {
      const report = await apiRequest<DailyClosingReport>(
        '/tenant/daily-closing',
        {
          method: 'POST',
          body: JSON.stringify({ reportDate }),
        },
      );
      setLatestZReport(report);
      await loadFinance();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to generate Z-Report.',
      );
    } finally {
      setGeneratingZ(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">
          Expenses &amp; End-of-Day Z-Reports
        </h1>
        <p className="text-sm text-muted">
          Track operational expenses and reconcile daily cash, online sales,
          VAT, COGS, and net profit.
        </p>
      </div>

      {error ? <ErrorBanner message={error} onRetry={loadFinance} /> : null}

      {/* Asymmetric Split: Expense Logger + Z-Report Generator */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Log Expense */}
        <div className="rounded-xl border border-hairline bg-card p-5 lg:col-span-5">
          <h2 className="font-display text-base font-semibold">
            Log Operating Expense
          </h2>
          <form onSubmit={handleAddExpense} className="mt-4 space-y-3">
            <div>
              <label htmlFor="exp-title" className="mb-1 block text-xs font-medium">
                Expense Title
              </label>
              <input
                id="exp-title"
                type="text"
                required
                value={expTitle}
                onChange={(e) => setExpTitle(e.target.value)}
                placeholder="Fresh mozzarella & produce"
                className="df-input"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="exp-cat" className="mb-1 block text-xs font-medium">
                  Category
                </label>
                <select
                  id="exp-cat"
                  value={expCategory}
                  onChange={(e) => setExpCategory(e.target.value)}
                  className="df-input"
                >
                  <option value="Ingredients">Ingredients</option>
                  <option value="Utilities">Utilities</option>
                  <option value="Packaging">Packaging</option>
                  <option value="Staff">Staff</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
              </div>
              <div>
                <label htmlFor="exp-amt" className="mb-1 block text-xs font-medium">
                  Amount ({currency})
                </label>
                <input
                  id="exp-amt"
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={expAmount}
                  onChange={(e) => setExpAmount(e.target.value)}
                  className="df-input"
                />
              </div>
            </div>

            <div>
              <label htmlFor="exp-notes" className="mb-1 block text-xs font-medium">
                Notes (Optional)
              </label>
              <input
                id="exp-notes"
                type="text"
                value={expNotes}
                onChange={(e) => setExpNotes(e.target.value)}
                className="df-input"
              />
            </div>

            <button
              type="submit"
              disabled={savingExp}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-ink"
            >
              <Plus className="h-3.5 w-3.5" />
              {savingExp ? 'Saving...' : 'Record Expense'}
            </button>
          </form>
        </div>

        {/* Right: Z-Report Generator */}
        <div className="rounded-xl border border-hairline bg-card p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-base font-semibold">
              Daily Closing Z-Report
            </h2>
            <form
              onSubmit={handleGenerateZReport}
              className="flex flex-wrap items-center gap-2"
            >
              <input
                type="date"
                required
                aria-label="Closing report date"
                value={reportDate}
                onChange={(e) => setReportDate(e.target.value)}
                className="df-input w-auto py-1.5 text-xs"
              />
              <button
                type="submit"
                disabled={generatingZ}
                className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-accent-ink"
              >
                <FileCheck2 className="h-3.5 w-3.5" />
                {generatingZ ? 'Closing...' : 'Generate Z-Report'}
              </button>
            </form>
          </div>

          {latestZReport ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                {
                  label: 'Report Date',
                  value: latestZReport.reportDate.slice(0, 10),
                },
                {
                  label: 'Completed / Cancelled',
                  value: `${latestZReport.totalOrders} / ${latestZReport.cancelledOrders}`,
                },
                {
                  label: 'Cash Sales',
                  value: `${currency} ${Number(latestZReport.cashSales).toFixed(2)}`,
                },
                {
                  label: 'Online Sales',
                  value: `${currency} ${Number(latestZReport.onlineSales).toFixed(2)}`,
                },
                {
                  label: 'VAT Collected',
                  value: `${currency} ${Number(latestZReport.totalVat).toFixed(2)}`,
                },
                {
                  label: 'Estimated COGS',
                  value: `${currency} ${Number(latestZReport.estimatedCogs).toFixed(2)}`,
                },
                {
                  label: 'Logged Expenses',
                  value: `${currency} ${Number(latestZReport.totalExpenses).toFixed(2)}`,
                },
                {
                  label: 'Net Profit',
                  value: `${currency} ${Number(latestZReport.netProfit).toFixed(2)}`,
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between rounded-lg border border-hairline bg-surface px-3 py-2 text-xs"
                >
                  <span className="text-muted">{row.label}</span>
                  <span className="font-mono font-bold tabular-nums text-ink">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted">
              Select a date and click Generate Z-Report to reconcile the day.
            </p>
          )}
        </div>
      </div>

      {/* Expense Ledger */}
      <div>
        <h2 className="mb-3 font-display text-base font-semibold">
          Expense Ledger
        </h2>
        {loading ? (
          <SkeletonBlock className="h-44" />
        ) : expenses.length === 0 ? (
          <EmptyState
            title="No expenses recorded"
            description="Logged expenses will appear here and deduct automatically from daily Z-Reports."
          />
        ) : (
          <ResponsiveTable
            caption="Recorded restaurant expenses"
            headers={['Title', 'Category', 'Date', 'Amount', 'Actions']}
          >
            {expenses.map((exp) => (
              <tr key={exp.id}>
                <td data-label="Title" className="font-medium">
                  {exp.title}
                </td>
                <td data-label="Category" className="text-muted">
                  {exp.category}
                </td>
                <td data-label="Date" className="font-mono text-xs text-muted">
                  {exp.expenseDate.slice(0, 10)}
                </td>
                <td
                  data-label="Amount"
                  className="font-mono font-semibold tabular-nums"
                >
                  {currency} {Number(exp.amount).toFixed(2)}
                </td>
                <td data-label="Actions">
                  <button
                    type="button"
                    onClick={() => handleDeleteExpense(exp.id)}
                    aria-label={`Delete ${exp.title}`}
                    className="rounded border border-hairline bg-surface p-1.5 text-muted hover:text-danger"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </ResponsiveTable>
        )}
      </div>

      {/* Historical Z-Reports */}
      <div>
        <h2 className="mb-3 font-display text-base font-semibold">
          Historical Z-Reports
        </h2>
        {reports.length === 0 ? (
          <EmptyState
            title="No closing reports yet"
            description="Generate your first end-of-day Z-Report above."
          />
        ) : (
          <ResponsiveTable
            caption="Historical daily closing Z-reports"
            headers={[
              'Date',
              'Orders',
              'Cash + Online',
              'COGS + Expenses',
              'Net Profit',
            ]}
          >
            {reports.map((rep) => (
              <tr key={rep.id}>
                <td data-label="Date" className="font-mono font-semibold">
                  {rep.reportDate.slice(0, 10)}
                </td>
                <td data-label="Orders" className="font-mono tabular-nums">
                  {rep.totalOrders}
                </td>
                <td
                  data-label="Cash + Online"
                  className="font-mono tabular-nums"
                >
                  {currency}{' '}
                  {(Number(rep.cashSales) + Number(rep.onlineSales)).toFixed(2)}
                </td>
                <td
                  data-label="COGS + Expenses"
                  className="font-mono tabular-nums text-muted"
                >
                  {currency}{' '}
                  {(
                    Number(rep.estimatedCogs) + Number(rep.totalExpenses)
                  ).toFixed(2)}
                </td>
                <td
                  data-label="Net Profit"
                  className="font-mono font-bold tabular-nums text-success"
                >
                  {currency} {Number(rep.netProfit).toFixed(2)}
                </td>
              </tr>
            ))}
          </ResponsiveTable>
        )}
      </div>
    </div>
  );
}

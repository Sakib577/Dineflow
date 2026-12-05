'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Download, Plus, Printer, QrCode, Trash2 } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { ModalDialog } from '@/components/ui/ModalDialog';
import {
  EmptyState,
  ErrorBanner,
  SkeletonBlock,
  StatusBadge,
} from '@/components/ui/StatePrimitives';
import { ApiError, apiRequest, getStoredTokens } from '@/lib/api';
import { createRealtimeSocket } from '@/lib/socket';
import type { TableRecord, TableStatus } from '@/lib/types';

const STATUS_TONE: Record<
  TableStatus,
  'success' | 'warning' | 'neutral' | 'danger'
> = {
  AVAILABLE: 'success',
  OCCUPIED: 'warning',
  RESERVED: 'neutral',
  NEEDS_CLEANING: 'danger',
};

export default function DashboardTablesPage() {
  const { restaurant } = useAuth();
  const [tables, setTables] = useState<TableRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Create modal
  const [createOpen, setCreateOpen] = useState(false);
  const [tableNumber, setTableNumber] = useState('');
  const [floorName, setFloorName] = useState('Ground Floor');
  const [capacity, setCapacity] = useState('4');
  const [saving, setSaving] = useState(false);

  // QR Modal
  const [qrTable, setQrTable] = useState<TableRecord | null>(null);
  const qrWrapperRef = useRef<HTMLDivElement>(null);

  const loadTables = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<TableRecord[]>('/tenant/tables');
      setTables(data);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to load tables.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTables();
  }, [loadTables]);

  useEffect(() => {
    const tokens = getStoredTokens();
    if (!tokens?.accessToken) return;
    const socket = createRealtimeSocket({ token: `Bearer ${tokens.accessToken}` });
    socket.on('table:updated', (updated: TableRecord) => {
      setTables((prev) =>
        prev.map((t) => (t.id === updated.id ? { ...t, ...updated } : t)),
      );
    });
    return () => {
      socket.disconnect();
    };
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await apiRequest('/tenant/tables', {
        method: 'POST',
        body: JSON.stringify({
          tableNumber: tableNumber.trim(),
          floorName: floorName.trim() || 'Ground Floor',
          capacity: Number(capacity) || 4,
        }),
      });
      setTableNumber('');
      setCreateOpen(false);
      await loadTables();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Could not create table.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id: string, status: TableStatus) => {
    try {
      const updated = await apiRequest<TableRecord>(`/tenant/tables/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setTables((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to update table status.',
      );
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiRequest(`/tenant/tables/${id}`, { method: 'DELETE' });
      setTables((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to delete table.',
      );
    }
  };

  const qrUrl =
    qrTable && restaurant
      ? `${typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'}/${restaurant.slug}/menu?table=${qrTable.qrToken}`
      : '';

  const downloadQrPng = () => {
    const canvas = qrWrapperRef.current?.querySelector('canvas');
    if (!canvas || !qrTable) return;
    const pngUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = `${restaurant?.slug || 'table'}-${qrTable.tableNumber}-qr.png`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">
            Tables &amp; QR Codes
          </h1>
          <p className="text-sm text-muted">
            {tables.length} / {restaurant?.plan.maxTables} tables used on{' '}
            {restaurant?.plan.name} plan.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-ink hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Table
        </button>
      </div>

      {error ? <ErrorBanner message={error} onRetry={loadTables} /> : null}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SkeletonBlock className="h-36" />
          <SkeletonBlock className="h-36" />
          <SkeletonBlock className="h-36" />
          <SkeletonBlock className="h-36" />
        </div>
      ) : tables.length === 0 ? (
        <EmptyState
          title="No tables configured"
          description="Add dining tables to generate printable table QR ordering cards."
        />
      ) : (
        <div className="no-print grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tables.map((table) => (
            <div
              key={table.id}
              className="flex flex-col justify-between rounded-xl border border-hairline bg-card p-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-bold">
                      {table.tableNumber}
                    </h2>
                    <p className="text-xs text-muted">
                      {table.floorName} · {table.capacity} seats
                    </p>
                  </div>
                  <StatusBadge
                    label={table.status}
                    tone={STATUS_TONE[table.status]}
                  />
                </div>

                <div className="mt-3">
                  <label className="sr-only" htmlFor={`status-${table.id}`}>
                    Table status
                  </label>
                  <select
                    id={`status-${table.id}`}
                    value={table.status}
                    onChange={(e) =>
                      handleStatusChange(table.id, e.target.value as TableStatus)
                    }
                    className="df-input py-1.5 text-xs"
                  >
                    <option value="AVAILABLE">AVAILABLE</option>
                    <option value="OCCUPIED">OCCUPIED</option>
                    <option value="RESERVED">RESERVED</option>
                    <option value="NEEDS_CLEANING">NEEDS_CLEANING</option>
                  </select>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-hairline pt-3">
                <button
                  type="button"
                  onClick={() => setQrTable(table)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3 py-1.5 text-xs font-semibold hover:border-accent"
                >
                  <QrCode className="h-3.5 w-3.5 text-accent" />
                  QR Code
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(table.id)}
                  aria-label={`Delete table ${table.tableNumber}`}
                  className="rounded border border-hairline bg-surface p-1.5 text-muted hover:text-danger"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Table Modal */}
      <ModalDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add Dining Table"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label htmlFor="t-num" className="mb-1 block text-xs font-medium">
              Table Number
            </label>
            <input
              id="t-num"
              type="text"
              required
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
              placeholder="T-09"
              className="df-input"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="t-floor" className="mb-1 block text-xs font-medium">
                Floor / Zone
              </label>
              <input
                id="t-floor"
                type="text"
                value={floorName}
                onChange={(e) => setFloorName(e.target.value)}
                className="df-input"
              />
            </div>
            <div>
              <label htmlFor="t-cap" className="mb-1 block text-xs font-medium">
                Seats
              </label>
              <input
                id="t-cap"
                type="number"
                min="1"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                className="df-input"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-ink"
          >
            {saving ? 'Adding...' : 'Create Table'}
          </button>
        </form>
      </ModalDialog>

      {/* Printable QR Modal */}
      <ModalDialog
        open={Boolean(qrTable)}
        onClose={() => setQrTable(null)}
        title={`Table ${qrTable?.tableNumber || ''} QR Card`}
        subtitle={restaurant?.name}
      >
        {qrTable ? (
          <div className="space-y-4 text-center">
            <div
              ref={qrWrapperRef}
              className="mx-auto inline-flex flex-col items-center rounded-2xl border border-hairline bg-[#FAF9F6] p-6 text-[#1A1916]"
            >
              <p className="font-display text-lg font-bold">
                {restaurant?.name}
              </p>
              <p className="mb-4 font-mono text-xs uppercase tracking-wider text-[#625F57]">
                Scan to Order · Table {qrTable.tableNumber}
              </p>
              <QRCodeCanvas value={qrUrl} size={200} level="M" includeMargin />
              <p className="mt-3 max-w-[220px] break-all font-mono text-[10px] text-[#625F57]">
                {qrUrl}
              </p>
            </div>

            <div className="no-print flex justify-center gap-3">
              <button
                type="button"
                onClick={downloadQrPng}
                className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-ink"
              >
                <Download className="h-3.5 w-3.5" />
                Download PNG
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface px-4 py-2 text-xs font-semibold"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Card
              </button>
            </div>
          </div>
        ) : null}
      </ModalDialog>
    </div>
  );
}

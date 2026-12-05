'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { ModalDialog } from '@/components/ui/ModalDialog';
import { ResponsiveTable } from '@/components/ui/ResponsiveTable';
import {
  EmptyState,
  ErrorBanner,
  SkeletonBlock,
  StatusBadge,
} from '@/components/ui/StatePrimitives';
import { ApiError, apiRequest } from '@/lib/api';
import type { Role, StaffMember } from '@/lib/types';

const STAFF_ROLES: Role[] = ['MANAGER', 'CASHIER', 'CHEF', 'WAITER', 'RIDER'];

export default function DashboardStaffPage() {
  const { restaurant } = useAuth();
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'CASHIER' as Role,
  });
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const loadStaff = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<StaffMember[]>('/tenant/staff');
      setStaff(data);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to load staff list.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStaff();
  }, [loadStaff]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setModalError(null);
    try {
      await apiRequest('/tenant/staff', {
        method: 'POST',
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || undefined,
          password: form.password,
          role: form.role,
        }),
      });
      setModalOpen(false);
      setForm({
        name: '',
        email: '',
        phone: '',
        password: '',
        role: 'CASHIER',
      });
      await loadStaff();
    } catch (err) {
      setModalError(
        err instanceof ApiError ? err.message : 'Could not add staff account.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (member: StaffMember) => {
    try {
      const updated = await apiRequest<StaffMember>(
        `/tenant/staff/${member.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ isActive: !member.isActive }),
        },
      );
      setStaff((prev) =>
        prev.map((s) => (s.id === member.id ? updated : s)),
      );
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to update staff status.',
      );
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiRequest(`/tenant/staff/${id}`, { method: 'DELETE' });
      setStaff((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to remove staff member.',
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">
            Staff &amp; Role Access
          </h1>
          <p className="text-sm text-muted">
            {staff.length} / {restaurant?.plan.maxStaff} accounts used on{' '}
            {restaurant?.plan.name} plan.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setModalError(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-ink hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Staff Member
        </button>
      </div>

      {error ? <ErrorBanner message={error} onRetry={loadStaff} /> : null}

      {loading ? (
        <SkeletonBlock className="h-56" />
      ) : staff.length === 0 ? (
        <EmptyState
          title="No staff members"
          description="Invite cashiers, chefs, waiters, and riders to operate POS, KDS, and mobile apps."
        />
      ) : (
        <ResponsiveTable
          caption="Restaurant staff accounts"
          headers={['Name', 'Email', 'Phone', 'Role', 'Status', 'Actions']}
        >
          {staff.map((member) => (
            <tr key={member.id}>
              <td data-label="Name" className="font-semibold">
                {member.name}
              </td>
              <td data-label="Email" className="font-mono text-xs text-muted">
                {member.email}
              </td>
              <td data-label="Phone" className="font-mono text-xs text-muted">
                {member.phone || '—'}
              </td>
              <td data-label="Role">
                <StatusBadge label={member.role} tone="warning" />
              </td>
              <td data-label="Status">
                {member.role === 'OWNER' ? (
                  <StatusBadge label="ACTIVE" tone="success" />
                ) : (
                  <button
                    type="button"
                    onClick={() => handleToggleActive(member)}
                  >
                    <StatusBadge
                      label={member.isActive ? 'ACTIVE' : 'DISABLED'}
                      tone={member.isActive ? 'success' : 'danger'}
                    />
                  </button>
                )}
              </td>
              <td data-label="Actions">
                {member.role !== 'OWNER' ? (
                  <button
                    type="button"
                    onClick={() => handleDelete(member.id)}
                    aria-label={`Remove ${member.name}`}
                    className="rounded border border-hairline bg-surface p-1.5 text-muted hover:text-danger"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <span className="text-xs text-muted">Owner</span>
                )}
              </td>
            </tr>
          ))}
        </ResponsiveTable>
      )}

      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Staff Account"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          {modalError ? <ErrorBanner message={modalError} /> : null}
          <div>
            <label htmlFor="s-name" className="mb-1 block text-xs font-medium">
              Full Name
            </label>
            <input
              id="s-name"
              type="text"
              required
              autoComplete="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="df-input"
            />
          </div>
          <div>
            <label htmlFor="s-email" className="mb-1 block text-xs font-medium">
              Work Email
            </label>
            <input
              id="s-email"
              type="email"
              required
              spellCheck={false}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="df-input"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="s-phone" className="mb-1 block text-xs font-medium">
                Phone
              </label>
              <input
                id="s-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="df-input"
              />
            </div>
            <div>
              <label htmlFor="s-role" className="mb-1 block text-xs font-medium">
                Role
              </label>
              <select
                id="s-role"
                value={form.role}
                onChange={(e) =>
                  setForm({ ...form, role: e.target.value as Role })
                }
                className="df-input"
              >
                {STAFF_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="s-pass" className="mb-1 block text-xs font-medium">
              Temporary Password (min 6 chars)
            </label>
            <input
              id="s-pass"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="df-input"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-ink"
          >
            {saving ? 'Creating...' : 'Create Staff Account'}
          </button>
        </form>
      </ModalDialog>
    </div>
  );
}

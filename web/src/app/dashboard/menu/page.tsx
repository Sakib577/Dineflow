'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, UtensilsCrossed } from 'lucide-react';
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
import type {
  CategoryRecord,
  MenuAddon,
  MenuItemRecord,
  MenuVariant,
} from '@/lib/types';

export default function DashboardMenuPage() {
  const { restaurant } = useAuth();
  const currency = restaurant?.currencySymbol || '৳';

  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [items, setItems] = useState<MenuItemRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Category modal
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [catName, setCatName] = useState('');
  const [catSort, setCatSort] = useState('0');
  const [savingCat, setSavingCat] = useState(false);

  // Item modal
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItemRecord | null>(null);
  const [form, setForm] = useState({
    categoryId: '',
    name: '',
    description: '',
    imageUrl: '',
    price: '',
    costPrice: '0',
    prepTimeMins: '15',
    isVeg: false,
    isAvailable: true,
  });
  const [variants, setVariants] = useState<MenuVariant[]>([]);
  const [addons, setAddons] = useState<MenuAddon[]>([]);
  const [savingItem, setSavingItem] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cats, menuItems] = await Promise.all([
        apiRequest<CategoryRecord[]>('/tenant/categories'),
        apiRequest<MenuItemRecord[]>('/tenant/menu-items'),
      ]);
      setCategories(cats);
      setItems(menuItems);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to load menu data.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCat(true);
    try {
      await apiRequest('/tenant/categories', {
        method: 'POST',
        body: JSON.stringify({
          name: catName.trim(),
          sortOrder: Number(catSort) || 0,
        }),
      });
      setCatName('');
      setCatSort('0');
      setCatModalOpen(false);
      await loadData();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Could not create category.',
      );
    } finally {
      setSavingCat(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    try {
      await apiRequest(`/tenant/categories/${id}`, { method: 'DELETE' });
      await loadData();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Could not delete category.',
      );
    }
  };

  const openCreateItem = () => {
    setEditingItem(null);
    setForm({
      categoryId: categories[0]?.id || '',
      name: '',
      description: '',
      imageUrl: '',
      price: '',
      costPrice: '0',
      prepTimeMins: '15',
      isVeg: false,
      isAvailable: true,
    });
    setVariants([]);
    setAddons([]);
    setItemModalOpen(true);
  };

  const openEditItem = (item: MenuItemRecord) => {
    setEditingItem(item);
    setForm({
      categoryId: item.categoryId,
      name: item.name,
      description: item.description || '',
      imageUrl: item.imageUrl || '',
      price: String(item.price),
      costPrice: String(item.costPrice),
      prepTimeMins: String(item.prepTimeMins),
      isVeg: item.isVeg,
      isAvailable: item.isAvailable,
    });
    setVariants(Array.isArray(item.variants) ? item.variants : []);
    setAddons(Array.isArray(item.addons) ? item.addons : []);
    setItemModalOpen(true);
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingItem(true);
    try {
      const payload = {
        categoryId: form.categoryId,
        name: form.name.trim(),
        description: form.description.trim() || undefined,
        imageUrl: form.imageUrl.trim() || undefined,
        price: Number(form.price),
        costPrice: Number(form.costPrice) || 0,
        prepTimeMins: Number(form.prepTimeMins) || 15,
        isVeg: form.isVeg,
        isAvailable: form.isAvailable,
        variants: variants.filter((v) => v.name.trim()),
        addons: addons.filter((a) => a.name.trim()),
      };

      if (editingItem) {
        await apiRequest(`/tenant/menu-items/${editingItem.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/tenant/menu-items', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setItemModalOpen(false);
      await loadData();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to save menu item.',
      );
    } finally {
      setSavingItem(false);
    }
  };

  const handleToggleStock = async (id: string) => {
    try {
      const updated = await apiRequest<MenuItemRecord>(
        `/tenant/menu-items/${id}/toggle-availability`,
        { method: 'PATCH' },
      );
      setItems((prev) => prev.map((it) => (it.id === id ? updated : it)));
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to toggle stock.',
      );
    }
  };

  const handleDeleteItem = async (id: string) => {
    try {
      await apiRequest(`/tenant/menu-items/${id}`, { method: 'DELETE' });
      setItems((prev) => prev.filter((it) => it.id !== id));
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to delete item.',
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">
            Menu &amp; Costing
          </h1>
          <p className="text-sm text-muted">
            Manage categories, dish pricing, COGS cost price, variants, and
            live stock availability.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCatModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-card px-3.5 py-2 text-xs font-semibold hover:bg-surface"
          >
            <Plus className="h-3.5 w-3.5" />
            New Category
          </button>
          <button
            type="button"
            disabled={categories.length === 0}
            onClick={openCreateItem}
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-ink hover:opacity-90 disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Dish
          </button>
        </div>
      </div>

      {error ? <ErrorBanner message={error} onRetry={loadData} /> : null}

      {/* Categories Strip */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-card px-3 py-1.5 text-xs"
          >
            <span className="font-semibold">{cat.name}</span>
            <span className="font-mono text-muted">
              ({cat._count?.menuItems ?? 0})
            </span>
            <button
              type="button"
              onClick={() => handleDeleteCategory(cat.id)}
              aria-label={`Delete category ${cat.name}`}
              className="text-muted hover:text-danger"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        ))}
      </div>

      {loading ? (
        <SkeletonBlock className="h-64" />
      ) : items.length === 0 ? (
        <EmptyState
          title="No menu items yet"
          description="Create at least one category, then add dishes with pricing and variants."
          action={
            <button
              type="button"
              onClick={() =>
                categories.length === 0
                  ? setCatModalOpen(true)
                  : openCreateItem()
              }
              className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-ink"
            >
              {categories.length === 0 ? 'Create Category' : 'Add First Dish'}
            </button>
          }
        />
      ) : (
        <ResponsiveTable
          caption="Menu items catalog"
          headers={[
            'Dish',
            'Category',
            'Price / Cost',
            'Prep',
            'Stock',
            'Actions',
          ]}
        >
          {items.map((item) => (
            <tr key={item.id}>
              <td data-label="Dish">
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-hairline bg-surface">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted/50">
                        <UtensilsCrossed className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="font-semibold">{item.name}</p>
                    <p className="text-xs text-muted">
                      {item.variants?.length || 0} variants ·{' '}
                      {item.addons?.length || 0} addons
                    </p>
                  </div>
                </div>
              </td>
              <td data-label="Category" className="text-muted">
                {item.category?.name || '—'}
              </td>
              <td data-label="Price / Cost" className="font-mono tabular-nums">
                <span className="font-semibold">
                  {currency} {Number(item.price).toFixed(2)}
                </span>
                <span className="ml-1.5 text-xs text-muted">
                  (Cost {currency} {Number(item.costPrice).toFixed(0)})
                </span>
              </td>
              <td data-label="Prep" className="font-mono text-xs tabular-nums">
                {item.prepTimeMins}m
              </td>
              <td data-label="Stock">
                <button
                  type="button"
                  onClick={() => handleToggleStock(item.id)}
                >
                  <StatusBadge
                    label={item.isAvailable ? 'IN STOCK' : 'SOLD OUT'}
                    tone={item.isAvailable ? 'success' : 'danger'}
                  />
                </button>
              </td>
              <td data-label="Actions">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditItem(item)}
                    aria-label={`Edit ${item.name}`}
                    className="rounded border border-hairline bg-surface p-1.5 text-muted hover:text-ink"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteItem(item.id)}
                    aria-label={`Delete ${item.name}`}
                    className="rounded border border-hairline bg-surface p-1.5 text-muted hover:text-danger"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </ResponsiveTable>
      )}

      {/* Category Modal */}
      <ModalDialog
        open={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        title="New Menu Category"
      >
        <form onSubmit={handleCreateCategory} className="space-y-4">
          <div>
            <label htmlFor="cat-name" className="mb-1 block text-xs font-medium">
              Category Name
            </label>
            <input
              id="cat-name"
              type="text"
              required
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="Wood-Fired Pizzas"
              className="df-input"
            />
          </div>
          <div>
            <label htmlFor="cat-sort" className="mb-1 block text-xs font-medium">
              Sort Order
            </label>
            <input
              id="cat-sort"
              type="number"
              value={catSort}
              onChange={(e) => setCatSort(e.target.value)}
              className="df-input"
            />
          </div>
          <button
            type="submit"
            disabled={savingCat}
            className="w-full rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-ink"
          >
            {savingCat ? 'Saving...' : 'Create Category'}
          </button>
        </form>
      </ModalDialog>

      {/* Item Modal */}
      <ModalDialog
        open={itemModalOpen}
        onClose={() => setItemModalOpen(false)}
        title={editingItem ? 'Edit Menu Item' : 'Add Menu Item'}
      >
        <form onSubmit={handleSaveItem} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="m-cat" className="mb-1 block text-xs font-medium">
                Category
              </label>
              <select
                id="m-cat"
                required
                value={form.categoryId}
                onChange={(e) =>
                  setForm({ ...form, categoryId: e.target.value })
                }
                className="df-input"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="m-name" className="mb-1 block text-xs font-medium">
                Dish Name
              </label>
              <input
                id="m-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="df-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="m-desc" className="mb-1 block text-xs font-medium">
              Description
            </label>
            <input
              id="m-desc"
              type="text"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="df-input"
            />
          </div>

          <div className="flex items-end gap-3">
            <div className="flex-1">
              <label htmlFor="m-img" className="mb-1 block text-xs font-medium">
                Dish Image URL (Optional)
              </label>
              <input
                id="m-img"
                type="url"
                value={form.imageUrl}
                onChange={(e) =>
                  setForm({ ...form, imageUrl: e.target.value })
                }
                placeholder="https://images.unsplash.com/..."
                className="df-input"
              />
            </div>
            {form.imageUrl.trim() ? (
              <img
                src={form.imageUrl.trim()}
                alt="Dish preview"
                className="h-11 w-11 shrink-0 rounded-lg border border-hairline bg-surface object-cover"
              />
            ) : null}
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="m-price" className="mb-1 block text-xs font-medium">
                Price ({currency})
              </label>
              <input
                id="m-price"
                type="number"
                step="0.01"
                min="0"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="df-input"
              />
            </div>
            <div>
              <label htmlFor="m-cost" className="mb-1 block text-xs font-medium">
                Cost ({currency})
              </label>
              <input
                id="m-cost"
                type="number"
                step="0.01"
                min="0"
                value={form.costPrice}
                onChange={(e) =>
                  setForm({ ...form, costPrice: e.target.value })
                }
                className="df-input"
              />
            </div>
            <div>
              <label htmlFor="m-prep" className="mb-1 block text-xs font-medium">
                Prep (mins)
              </label>
              <input
                id="m-prep"
                type="number"
                min="1"
                value={form.prepTimeMins}
                onChange={(e) =>
                  setForm({ ...form, prepTimeMins: e.target.value })
                }
                className="df-input"
              />
            </div>
          </div>

          <div className="flex items-center gap-6 text-xs">
            <label className="flex items-center gap-2 font-medium">
              <input
                type="checkbox"
                checked={form.isVeg}
                onChange={(e) => setForm({ ...form, isVeg: e.target.checked })}
              />
              Vegetarian
            </label>
            <label className="flex items-center gap-2 font-medium">
              <input
                type="checkbox"
                checked={form.isAvailable}
                onChange={(e) =>
                  setForm({ ...form, isAvailable: e.target.checked })
                }
              />
              Available in Stock
            </label>
          </div>

          {/* Dynamic Variants Builder */}
          <div className="rounded-lg border border-hairline bg-surface p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold">Variants</span>
              <button
                type="button"
                onClick={() =>
                  setVariants([...variants, { name: '', priceDelta: 0 }])
                }
                className="text-xs font-semibold text-accent"
              >
                + Add Variant
              </button>
            </div>
            <div className="mt-2 space-y-2">
              {variants.map((v, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. 14 inch"
                    value={v.name}
                    onChange={(e) => {
                      const next = [...variants];
                      next[i] = { ...next[i], name: e.target.value };
                      setVariants(next);
                    }}
                    className="df-input py-1.5 text-xs"
                  />
                  <input
                    type="number"
                    placeholder="+Delta"
                    value={v.priceDelta}
                    onChange={(e) => {
                      const next = [...variants];
                      next[i] = {
                        ...next[i],
                        priceDelta: Number(e.target.value),
                      };
                      setVariants(next);
                    }}
                    className="df-input w-24 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setVariants(variants.filter((_, idx) => idx !== i))
                    }
                    className="px-2 text-danger"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Dynamic Addons Builder */}
          <div className="rounded-lg border border-hairline bg-surface p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold">Addons</span>
              <button
                type="button"
                onClick={() => setAddons([...addons, { name: '', price: 0 }])}
                className="text-xs font-semibold text-accent"
              >
                + Add Addon
              </button>
            </div>
            <div className="mt-2 space-y-2">
              {addons.map((a, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Extra Cheese"
                    value={a.name}
                    onChange={(e) => {
                      const next = [...addons];
                      next[i] = { ...next[i], name: e.target.value };
                      setAddons(next);
                    }}
                    className="df-input py-1.5 text-xs"
                  />
                  <input
                    type="number"
                    placeholder="Price"
                    value={a.price}
                    onChange={(e) => {
                      const next = [...addons];
                      next[i] = { ...next[i], price: Number(e.target.value) };
                      setAddons(next);
                    }}
                    className="df-input w-24 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setAddons(addons.filter((_, idx) => idx !== i))
                    }
                    className="px-2 text-danger"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={savingItem}
            className="w-full rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-ink"
          >
            {savingItem
              ? 'Saving...'
              : editingItem
                ? 'Update Menu Item'
                : 'Create Menu Item'}
          </button>
        </form>
      </ModalDialog>
    </div>
  );
}

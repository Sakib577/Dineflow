'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import {
  Clock,
  Leaf,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import { ModalDialog } from '@/components/ui/ModalDialog';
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
  OrderType,
  PaymentMethod,
  TableRecord,
} from '@/lib/types';

interface PublicMenuResponse {
  restaurant: {
    id: string;
    name: string;
    slug: string;
    description?: string | null;
    address: string;
    phone: string;
    currencySymbol: string;
    vatPercentage: number;
    defaultDeliveryFee: number;
  };
  table: TableRecord | null;
  categories: CategoryRecord[];
}

interface CartItem {
  key: string;
  menuItem: MenuItemRecord;
  quantity: number;
  selectedVariant: MenuVariant | null;
  selectedAddons: MenuAddon[];
  specialNotes: string;
  unitPrice: number;
}

function PublicMenuContent() {
  const params = useParams<{ slug: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();

  const slug = params.slug;
  const tableToken = searchParams.get('table') || undefined;

  const [menuData, setMenuData] = useState<PublicMenuResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeCategoryId, setActiveCategoryId] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);

  // Item configuration modal
  const [selectedItem, setSelectedItem] = useState<MenuItemRecord | null>(null);
  const [chosenVariant, setChosenVariant] = useState<MenuVariant | null>(null);
  const [chosenAddons, setChosenAddons] = useState<MenuAddon[]>([]);
  const [itemQty, setItemQty] = useState(1);
  const [itemNotes, setItemNotes] = useState('');

  // Cart & Checkout
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [orderType, setOrderType] = useState<OrderType>(
    tableToken ? 'DINE_IN' : 'TAKEAWAY',
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
  const [onlineGateway, setOnlineGateway] = useState<'SSLCOMMERZ' | 'STRIPE'>(
    'SSLCOMMERZ',
  );
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [kitchenNotes, setKitchenNotes] = useState('');
  const [placingOrder, setPlacingOrder] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const fetchMenu = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = tableToken
        ? `?tableToken=${encodeURIComponent(tableToken)}`
        : '';
      const res = await apiRequest<PublicMenuResponse>(
        `/public/restaurants/${slug}/menu${qs}`,
        { auth: false },
      );
      setMenuData(res);
      if (res.table) {
        setOrderType('DINE_IN');
      }
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Unable to load menu right now.',
      );
    } finally {
      setLoading(false);
    }
  }, [slug, tableToken]);

  useEffect(() => {
    fetchMenu();
  }, [fetchMenu]);

  const openItemModal = (item: MenuItemRecord) => {
    const variants = Array.isArray(item.variants) ? item.variants : [];
    setSelectedItem(item);
    setChosenVariant(variants.length > 0 ? variants[0] : null);
    setChosenAddons([]);
    setItemQty(1);
    setItemNotes('');
  };

  const toggleAddon = (addon: MenuAddon) => {
    setChosenAddons((prev) =>
      prev.some((a) => a.name === addon.name)
        ? prev.filter((a) => a.name !== addon.name)
        : [...prev, addon],
    );
  };

  const configuredUnitPrice = useMemo(() => {
    if (!selectedItem) return 0;
    const base = Number(selectedItem.price);
    const vDelta = Number(chosenVariant?.priceDelta ?? 0);
    const aDelta = chosenAddons.reduce((s, a) => s + Number(a.price ?? 0), 0);
    return base + vDelta + aDelta;
  }, [selectedItem, chosenVariant, chosenAddons]);

  const addToCart = () => {
    if (!selectedItem) return;
    const key = JSON.stringify({
      id: selectedItem.id,
      v: chosenVariant?.name ?? '',
      a: chosenAddons.map((a) => a.name).sort(),
      n: itemNotes.trim(),
    });

    setCart((prev) => {
      const existing = prev.find((c) => c.key === key);
      if (existing) {
        return prev.map((c) =>
          c.key === key ? { ...c, quantity: c.quantity + itemQty } : c,
        );
      }
      return [
        ...prev,
        {
          key,
          menuItem: selectedItem,
          quantity: itemQty,
          selectedVariant: chosenVariant,
          selectedAddons: chosenAddons,
          specialNotes: itemNotes.trim(),
          unitPrice: configuredUnitPrice,
        },
      ];
    });
    setSelectedItem(null);
  };

  const updateCartQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.key === key ? { ...c, quantity: c.quantity + delta } : c,
        )
        .filter((c) => c.quantity > 0),
    );
  };

  const totals = useMemo(() => {
    const subtotal = cart.reduce((s, c) => s + c.unitPrice * c.quantity, 0);
    const vatPct = menuData?.restaurant.vatPercentage ?? 0;
    const vatAmount = Math.round(subtotal * (vatPct / 100) * 100) / 100;
    const deliveryFee =
      orderType === 'DELIVERY'
        ? (menuData?.restaurant.defaultDeliveryFee ?? 0)
        : 0;
    const total = Math.round((subtotal + vatAmount + deliveryFee) * 100) / 100;
    return { subtotal, vatAmount, deliveryFee, total };
  }, [cart, menuData, orderType]);

  const filteredCategories = useMemo(() => {
    if (!menuData) return [];
    const q = searchQuery.trim().toLowerCase();

    return menuData.categories
      .filter((c) => activeCategoryId === 'ALL' || c.id === activeCategoryId)
      .map((cat) => ({
        ...cat,
        menuItems: (cat.menuItems ?? []).filter((item) => {
          if (vegOnly && !item.isVeg) return false;
          if (!q) return true;
          return (
            item.name.toLowerCase().includes(q) ||
            (item.description ?? '').toLowerCase().includes(q)
          );
        }),
      }))
      .filter((cat) => cat.menuItems.length > 0);
  }, [menuData, activeCategoryId, searchQuery, vegOnly]);

  const handleCheckout = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setCheckoutError(null);
    setPlacingOrder(true);

    try {
      const order = await apiRequest<{ id: string }>(
        `/public/restaurants/${slug}/orders`,
        {
          method: 'POST',
          auth: false,
          body: JSON.stringify({
            orderType,
            tableToken: orderType === 'DINE_IN' ? tableToken : undefined,
            customerName: customerName.trim() || undefined,
            customerPhone: customerPhone.trim() || undefined,
            deliveryAddress:
              orderType === 'DELIVERY' ? deliveryAddress.trim() : undefined,
            paymentMethod,
            kitchenNotes: kitchenNotes.trim() || undefined,
            items: cart.map((c) => ({
              menuItemId: c.menuItem.id,
              quantity: c.quantity,
              selectedVariant: c.selectedVariant,
              selectedAddons: c.selectedAddons,
              specialNotes: c.specialNotes || undefined,
            })),
          }),
        },
      );

      if (paymentMethod === 'ONLINE') {
        const payRes = await apiRequest<{ paymentUrl: string }>(
          '/payments/initiate-order-payment',
          {
            method: 'POST',
            auth: false,
            body: JSON.stringify({
              orderId: order.id,
              gateway: onlineGateway,
            }),
          },
        );
        window.location.href = payRes.paymentUrl;
        return;
      }

      setCart([]);
      setCartOpen(false);
      router.push(`/${slug}/order/${order.id}`);
    } catch (err) {
      setCheckoutError(
        err instanceof ApiError ? err.message : 'Could not place your order.',
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  const currency = menuData?.restaurant.currencySymbol || '৳';

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 px-4 py-8">
        <SkeletonBlock className="h-24 w-full" />
        <SkeletonBlock className="h-12 w-full" />
        <div className="grid gap-4 sm:grid-cols-2">
          <SkeletonBlock className="h-32 w-full" />
          <SkeletonBlock className="h-32 w-full" />
          <SkeletonBlock className="h-32 w-full" />
          <SkeletonBlock className="h-32 w-full" />
        </div>
      </div>
    );
  }

  if (error || !menuData) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <ErrorBanner
          message={error || 'Restaurant menu not found.'}
          onRetry={fetchMenu}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas pb-28 text-ink">
      {/* Restaurant Header */}
      <header className="border-b border-hairline bg-card">
        <div className="mx-auto max-w-4xl px-4 py-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight">
                {menuData.restaurant.name}
              </h1>
              <p className="mt-0.5 text-sm text-muted">
                {menuData.restaurant.address} · {menuData.restaurant.phone}
              </p>
            </div>

            {menuData.table ? (
              <StatusBadge
                label={`Table ${menuData.table.tableNumber} · ${menuData.table.floorName}`}
                tone="warning"
              />
            ) : (
              <div className="inline-flex rounded-lg border border-hairline bg-surface p-1">
                {(['TAKEAWAY', 'DELIVERY'] as OrderType[]).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setOrderType(type)}
                    className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                      orderType === type
                        ? 'bg-accent text-accent-ink'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    {type === 'TAKEAWAY' ? 'Takeaway' : 'Delivery'}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sticky Search & Category Tabs */}
        <div className="border-t border-hairline bg-surface/90 px-4 py-3">
          <div className="mx-auto max-w-4xl space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  type="search"
                  enterKeyHint="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search dishes, ingredients..."
                  aria-label="Search menu items"
                  className="df-input pl-9"
                />
              </div>

              <button
                type="button"
                onClick={() => setVegOnly((v) => !v)}
                aria-pressed={vegOnly}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                  vegOnly
                    ? 'border-success bg-success/10 text-success'
                    : 'border-hairline bg-card text-muted hover:text-ink'
                }`}
              >
                <Leaf className="h-3.5 w-3.5" />
                Veg Only
              </button>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setActiveCategoryId('ALL')}
                className={`shrink-0 rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors ${
                  activeCategoryId === 'ALL'
                    ? 'border-accent bg-accent text-accent-ink'
                    : 'border-hairline bg-card text-muted hover:text-ink'
                }`}
              >
                All Categories
              </button>
              {menuData.categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategoryId(cat.id)}
                  className={`shrink-0 rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors ${
                    activeCategoryId === cat.id
                      ? 'border-accent bg-accent text-accent-ink'
                      : 'border-hairline bg-card text-muted hover:text-ink'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Menu Grid */}
      <main className="mx-auto max-w-4xl px-4 py-6">
        {filteredCategories.length === 0 ? (
          <EmptyState
            title="No matching dishes"
            description="Try clearing your search filter or switching categories."
            action={
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setVegOnly(false);
                  setActiveCategoryId('ALL');
                }}
                className="rounded-lg border border-hairline bg-surface px-4 py-2 text-xs font-semibold hover:bg-card"
              >
                Reset Filters
              </button>
            }
          />
        ) : (
          <div className="space-y-8">
            {filteredCategories.map((cat) => (
              <section key={cat.id}>
                <h2 className="font-display text-lg font-bold tracking-tight">
                  {cat.name}
                </h2>
                <div className="mt-3 grid gap-3.5 sm:grid-cols-2">
                  {(cat.menuItems ?? []).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!item.isAvailable}
                      onClick={() => openItemModal(item)}
                      className="flex flex-col justify-between rounded-xl border border-hairline bg-card p-4 text-left transition-colors hover:border-accent/60 disabled:cursor-not-allowed disabled:opacity-55"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-display text-base font-semibold text-ink">
                              {item.name}
                            </h3>
                            {item.isVeg ? (
                              <span
                                title="Vegetarian"
                                className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border border-success/40 text-success"
                              >
                                <Leaf className="h-3 w-3" />
                              </span>
                            ) : null}
                          </div>
                          {item.description ? (
                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                              {item.description}
                            </p>
                          ) : null}
                        </div>

                        <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-hairline bg-surface">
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
                              <UtensilsCrossed className="h-6 w-6" />
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-hairline pt-2.5">
                        <span className="font-mono text-sm font-bold tabular-nums text-ink">
                          {currency} {Number(item.price).toFixed(2)}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-xs text-muted">
                          <Clock className="h-3 w-3" />
                          {item.isAvailable
                            ? `${item.prepTimeMins}m`
                            : 'Sold Out'}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>

      {/* Floating Bottom Cart Bar */}
      {cart.length > 0 ? (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-hairline bg-card/95 px-4 py-3 backdrop-blur-sm">
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-4">
            <div>
              <p className="font-mono text-xs text-muted">
                {cart.reduce((s, c) => s + c.quantity, 0)} items selected
              </p>
              <p className="font-mono text-base font-bold tabular-nums">
                {currency} {totals.total.toFixed(2)}{' '}
                <span className="text-xs font-normal text-muted">
                  (incl. VAT)
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink hover:opacity-90"
            >
              <ShoppingBag className="h-4 w-4" />
              View Cart &amp; Checkout
            </button>
          </div>
        </div>
      ) : null}

      {/* Item Configuration Modal */}
      <ModalDialog
        open={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        title={selectedItem?.name || 'Configure Dish'}
        subtitle={selectedItem?.description || undefined}
      >
        {selectedItem ? (
          <div className="space-y-5">
            {selectedItem.imageUrl ? (
              <div className="aspect-[16/9] w-full overflow-hidden rounded-xl border border-hairline bg-surface">
                <img
                  src={selectedItem.imageUrl}
                  alt={selectedItem.name}
                  className="h-full w-full object-cover"
                />
              </div>
            ) : null}
            {Array.isArray(selectedItem.variants) &&
            selectedItem.variants.length > 0 ? (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Select Size / Option
                </p>
                <div className="mt-2 space-y-2">
                  {selectedItem.variants.map((v) => (
                    <label
                      key={v.name}
                      className="flex cursor-pointer items-center justify-between rounded-lg border border-hairline bg-surface px-3 py-2 text-sm"
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="variant"
                          checked={chosenVariant?.name === v.name}
                          onChange={() => setChosenVariant(v)}
                        />
                        <span>{v.name}</span>
                      </span>
                      <span className="font-mono text-xs tabular-nums text-muted">
                        {Number(v.priceDelta) > 0
                          ? `+${currency} ${Number(v.priceDelta)}`
                          : 'Included'}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            ) : null}

            {Array.isArray(selectedItem.addons) &&
            selectedItem.addons.length > 0 ? (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Optional Addons
                </p>
                <div className="mt-2 space-y-2">
                  {selectedItem.addons.map((a) => (
                    <label
                      key={a.name}
                      className="flex cursor-pointer items-center justify-between rounded-lg border border-hairline bg-surface px-3 py-2 text-sm"
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={chosenAddons.some((c) => c.name === a.name)}
                          onChange={() => toggleAddon(a)}
                        />
                        <span>{a.name}</span>
                      </span>
                      <span className="font-mono text-xs tabular-nums text-muted">
                        +{currency} {Number(a.price)}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            ) : null}

            <div>
              <label
                htmlFor="dish-notes"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Special Kitchen Instructions
              </label>
              <input
                id="dish-notes"
                type="text"
                value={itemNotes}
                onChange={(e) => setItemNotes(e.target.value)}
                placeholder="e.g. Less spicy, no onions"
                className="df-input"
              />
            </div>

            <div className="flex items-center justify-between border-t border-hairline pt-4">
              <div className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-surface p-1">
                <button
                  type="button"
                  onClick={() => setItemQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="rounded p-1.5 hover:bg-card"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-6 text-center font-mono text-sm font-semibold tabular-nums">
                  {itemQty}
                </span>
                <button
                  type="button"
                  onClick={() => setItemQty((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="rounded p-1.5 hover:bg-card"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={addToCart}
                className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink hover:opacity-90"
              >
                Add · {currency} {(configuredUnitPrice * itemQty).toFixed(2)}
              </button>
            </div>
          </div>
        ) : null}
      </ModalDialog>

      {/* Cart & Checkout Modal */}
      <ModalDialog
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        title="Review & Place Order"
        subtitle={
          menuData.table
            ? `Dine-In · Table ${menuData.table.tableNumber}`
            : `${orderType} Order`
        }
      >
        <form onSubmit={handleCheckout} className="space-y-4">
          {checkoutError ? <ErrorBanner message={checkoutError} /> : null}

          <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
            {cart.map((c) => (
              <div
                key={c.key}
                className="flex items-center justify-between gap-3 rounded-lg border border-hairline bg-surface px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {c.menuItem.name}
                  </p>
                  <p className="text-xs text-muted">
                    {c.selectedVariant ? `${c.selectedVariant.name} ` : ''}
                    {c.selectedAddons.length > 0
                      ? `+ ${c.selectedAddons.map((a) => a.name).join(', ')}`
                      : ''}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateCartQty(c.key, -1)}
                    aria-label="Decrease"
                    className="rounded border border-hairline bg-card p-1"
                  >
                    {c.quantity === 1 ? (
                      <Trash2 className="h-3.5 w-3.5 text-danger" />
                    ) : (
                      <Minus className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <span className="w-5 text-center font-mono text-xs tabular-nums">
                    {c.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateCartQty(c.key, 1)}
                    aria-label="Increase"
                    className="rounded border border-hairline bg-card p-1"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-20 text-right font-mono text-xs font-semibold tabular-nums">
                    {currency} {(c.unitPrice * c.quantity).toFixed(2)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-1 rounded-lg border border-hairline bg-surface p-3 font-mono text-xs">
            <div className="flex justify-between text-muted">
              <span>Subtotal</span>
              <span className="tabular-nums">
                {currency} {totals.subtotal.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-muted">
              <span>VAT ({menuData.restaurant.vatPercentage}%)</span>
              <span className="tabular-nums">
                {currency} {totals.vatAmount.toFixed(2)}
              </span>
            </div>
            {orderType === 'DELIVERY' ? (
              <div className="flex justify-between text-muted">
                <span>Delivery Fee</span>
                <span className="tabular-nums">
                  {currency} {totals.deliveryFee.toFixed(2)}
                </span>
              </div>
            ) : null}
            <div className="flex justify-between border-t border-hairline pt-1.5 text-sm font-bold text-ink">
              <span>Total</span>
              <span className="tabular-nums">
                {currency} {totals.total.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="cust-name"
                className="mb-1 block text-xs font-medium"
              >
                Your Name {orderType === 'DELIVERY' ? '*' : '(Optional)'}
              </label>
              <input
                id="cust-name"
                type="text"
                autoComplete="name"
                required={orderType === 'DELIVERY'}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="df-input"
              />
            </div>
            <div>
              <label
                htmlFor="cust-phone"
                className="mb-1 block text-xs font-medium"
              >
                Phone {orderType === 'DELIVERY' ? '*' : '(Optional)'}
              </label>
              <input
                id="cust-phone"
                type="tel"
                autoComplete="tel"
                required={orderType === 'DELIVERY'}
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="df-input"
              />
            </div>
          </div>

          {orderType === 'DELIVERY' ? (
            <div>
              <label
                htmlFor="del-address"
                className="mb-1 block text-xs font-medium"
              >
                Delivery Address *
              </label>
              <input
                id="del-address"
                type="text"
                autoComplete="street-address"
                required
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="House, Road, Block / Apartment"
                className="df-input"
              />
            </div>
          ) : null}

          <div>
            <label
              htmlFor="kitchen-notes"
              className="mb-1 block text-xs font-medium"
            >
              Order Notes (Optional)
            </label>
            <input
              id="kitchen-notes"
              type="text"
              value={kitchenNotes}
              onChange={(e) => setKitchenNotes(e.target.value)}
              placeholder="Cutlery, napkins, allergy note..."
              className="df-input"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-medium">Payment Method</span>
            <div className="grid grid-cols-2 gap-2">
              {(['CASH', 'ONLINE'] as PaymentMethod[]).map((pm) => (
                <button
                  key={pm}
                  type="button"
                  onClick={() => setPaymentMethod(pm)}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
                    paymentMethod === pm
                      ? 'border-accent bg-accent-soft text-accent'
                      : 'border-hairline bg-surface text-muted'
                  }`}
                >
                  {pm === 'CASH'
                    ? orderType === 'DELIVERY'
                      ? 'Cash on Delivery'
                      : 'Pay at Counter'
                    : 'Online Payment'}
                </button>
              ))}
            </div>
            {paymentMethod === 'ONLINE' ? (
              <div className="grid grid-cols-2 gap-2 pt-1">
                {(['SSLCOMMERZ', 'STRIPE'] as const).map((gw) => (
                  <button
                    key={gw}
                    type="button"
                    onClick={() => setOnlineGateway(gw)}
                    className={`rounded-md border px-2.5 py-1.5 font-mono text-xs ${
                      onlineGateway === gw
                        ? 'border-accent bg-card font-semibold text-ink'
                        : 'border-hairline bg-surface text-muted'
                    }`}
                  >
                    {gw}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={placingOrder || cart.length === 0}
            className="w-full rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-accent-ink hover:opacity-90 disabled:opacity-60"
          >
            {placingOrder
              ? 'Submitting Order...'
              : `Confirm Order · ${currency} ${totals.total.toFixed(2)}`}
          </button>
        </form>
      </ModalDialog>
    </div>
  );
}

export default function PublicMenuPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl space-y-4 px-4 py-8">
          <SkeletonBlock className="h-24 w-full" />
          <SkeletonBlock className="h-48 w-full" />
        </div>
      }
    >
      <PublicMenuContent />
    </Suspense>
  );
}

import { BadRequestException } from '@nestjs/common';
import { OrderType } from '@prisma/client';

export interface OrderItemInput {
  menuItemId: string;
  quantity: number;
  selectedVariant?: { name: string; priceDelta?: number } | null;
  selectedAddons?: Array<{ name: string; price?: number }>;
  specialNotes?: string;
}

export interface MenuItemRecord {
  id: string;
  name: string;
  price: any;
  costPrice: any;
  isAvailable: boolean;
  prepTimeMins: number;
  variants: any;
  addons: any;
}

export interface ComputedOrderLine {
  menuItemId: string;
  itemNameSnapshot: string;
  quantity: number;
  unitPrice: number;
  costSnapshot: number;
  selectedVariant: any;
  selectedAddons: any[];
  specialNotes?: string;
  lineTotal: number;
}

export function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

export function computeOrderFinancials(params: {
  items: OrderItemInput[];
  menuMap: Map<string, MenuItemRecord>;
  orderType: OrderType;
  vatPercentage: number;
  defaultDeliveryFee: number;
  appliedDiscount?: number;
}) {
  const computedLines: ComputedOrderLine[] = [];
  let subtotal = 0;

  for (const input of params.items) {
    const menu = params.menuMap.get(input.menuItemId);
    if (!menu) {
      throw new BadRequestException(`Menu item ${input.menuItemId} not found`);
    }
    if (!menu.isAvailable) {
      throw new BadRequestException(`Menu item "${menu.name}" is currently unavailable`);
    }

    const basePrice = Number(menu.price);
    const variantDelta = Number(input.selectedVariant?.priceDelta ?? 0);
    const addons = Array.isArray(input.selectedAddons) ? input.selectedAddons : [];
    const addonsTotal = addons.reduce((sum, a) => sum + Number(a.price ?? 0), 0);

    const unitPrice = roundCurrency(basePrice + variantDelta + addonsTotal);
    const lineTotal = roundCurrency(unitPrice * input.quantity);
    subtotal = roundCurrency(subtotal + lineTotal);

    computedLines.push({
      menuItemId: menu.id,
      itemNameSnapshot: menu.name,
      quantity: input.quantity,
      unitPrice,
      costSnapshot: Number(menu.costPrice),
      selectedVariant: input.selectedVariant ?? null,
      selectedAddons: addons,
      specialNotes: input.specialNotes,
      lineTotal,
    });
  }

  const discountAmount = roundCurrency(
    Math.min(Math.max(params.appliedDiscount ?? 0, 0), subtotal),
  );
  const taxableAmount = roundCurrency(subtotal - discountAmount);
  const vatAmount = roundCurrency(taxableAmount * (params.vatPercentage / 100));
  const deliveryFee =
    params.orderType === OrderType.DELIVERY
      ? roundCurrency(params.defaultDeliveryFee)
      : 0;
  const totalAmount = roundCurrency(taxableAmount + vatAmount + deliveryFee);

  return {
    lines: computedLines,
    subtotal,
    discountAmount,
    vatAmount,
    deliveryFee,
    totalAmount,
  };
}

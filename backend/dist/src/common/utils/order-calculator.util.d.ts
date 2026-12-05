import { OrderType } from '@prisma/client';
export interface OrderItemInput {
    menuItemId: string;
    quantity: number;
    selectedVariant?: {
        name: string;
        priceDelta?: number;
    } | null;
    selectedAddons?: Array<{
        name: string;
        price?: number;
    }>;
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
export declare function roundCurrency(value: number): number;
export declare function computeOrderFinancials(params: {
    items: OrderItemInput[];
    menuMap: Map<string, MenuItemRecord>;
    orderType: OrderType;
    vatPercentage: number;
    defaultDeliveryFee: number;
    appliedDiscount?: number;
}): {
    lines: ComputedOrderLine[];
    subtotal: number;
    discountAmount: number;
    vatAmount: number;
    deliveryFee: number;
    totalAmount: number;
};

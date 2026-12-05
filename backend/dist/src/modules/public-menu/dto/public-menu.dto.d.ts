import { OrderType, PaymentMethod } from '@prisma/client';
export declare class PublicOrderItemDto {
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
export declare class CreatePublicOrderDto {
    orderType: OrderType;
    tableToken?: string;
    customerName?: string;
    customerPhone?: string;
    deliveryAddress?: string;
    paymentMethod: PaymentMethod;
    kitchenNotes?: string;
    items: PublicOrderItemDto[];
}

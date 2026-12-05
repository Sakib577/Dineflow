import { OrderStatus, OrderType, PaymentMethod, TableStatus } from '@prisma/client';
export declare class PosOrderItemDto {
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
export declare class CreatePosOrderDto {
    orderType: OrderType;
    tableId?: string;
    existingOrderId?: string;
    discountAmount?: number;
    paymentMethod?: PaymentMethod;
    customerName?: string;
    customerPhone?: string;
    deliveryAddress?: string;
    kitchenNotes?: string;
    items: PosOrderItemDto[];
}
export declare class OfflineOrderDto extends CreatePosOrderDto {
    offlineClientUuid: string;
    createdAt?: string;
}
export declare class OfflineSyncDto {
    orders: OfflineOrderDto[];
}
export declare class UpdateOrderStatusDto {
    status: OrderStatus;
}
export declare class AssignRiderDto {
    riderId: string;
}
export declare class VerifyDeliveryDto {
    otp: string;
}
export declare class SettleCashDto {
    discountAmount?: number;
    amountTendered: number;
}
export declare class UpdateOperationalTableStatusDto {
    status: TableStatus;
}

import { SubscriptionTier } from '@prisma/client';
export declare enum PaymentGatewayType {
    SSLCOMMERZ = "SSLCOMMERZ",
    STRIPE = "STRIPE"
}
export declare class InitiateOrderPaymentDto {
    orderId: string;
    gateway: PaymentGatewayType;
}
export declare class InitiateSubscriptionDto {
    planTier: SubscriptionTier;
    gateway: PaymentGatewayType;
}
export declare class GatewayWebhookDto {
    gatewayTrxId: string;
    status?: string;
    planTier?: SubscriptionTier;
}

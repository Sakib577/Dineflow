import { TransactionType } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
export declare class PaymentsRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findOrderWithRestaurant(orderId: string): import(".prisma/client").Prisma.Prisma__OrderClient<({
        restaurant: {
            plan: {
                id: string;
                tier: import(".prisma/client").$Enums.SubscriptionTier;
                name: string;
                monthlyPrice: import("@prisma/client/runtime/library").Decimal;
                maxTables: number;
                maxStaff: number;
                commissionRate: import("@prisma/client/runtime/library").Decimal;
                features: import("@prisma/client/runtime/library").JsonValue;
                createdAt: Date;
            };
        } & {
            id: string;
            name: string;
            createdAt: Date;
            phone: string;
            isActive: boolean;
            updatedAt: Date;
            slug: string;
            description: string | null;
            logoUrl: string | null;
            address: string;
            currencySymbol: string;
            vatPercentage: import("@prisma/client/runtime/library").Decimal;
            defaultDeliveryFee: import("@prisma/client/runtime/library").Decimal;
            planId: string;
            subscriptionStatus: import(".prisma/client").$Enums.SubscriptionStatus;
            subscriptionEndsAt: Date;
        };
    } & {
        id: string;
        createdAt: Date;
        restaurantId: string;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.OrderStatus;
        orderType: import(".prisma/client").$Enums.OrderType;
        tableId: string | null;
        discountAmount: import("@prisma/client/runtime/library").Decimal;
        paymentMethod: import(".prisma/client").$Enums.PaymentMethod;
        customerName: string | null;
        customerPhone: string | null;
        deliveryAddress: string | null;
        kitchenNotes: string | null;
        offlineClientUuid: string | null;
        riderId: string | null;
        orderNumber: string;
        waiterId: string | null;
        subtotal: import("@prisma/client/runtime/library").Decimal;
        vatAmount: import("@prisma/client/runtime/library").Decimal;
        deliveryFee: import("@prisma/client/runtime/library").Decimal;
        platformCommission: import("@prisma/client/runtime/library").Decimal;
        totalAmount: import("@prisma/client/runtime/library").Decimal;
        paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
        deliveryOtp: string | null;
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    findRestaurantWithPlan(restaurantId: string): import(".prisma/client").Prisma.Prisma__RestaurantClient<({
        plan: {
            id: string;
            tier: import(".prisma/client").$Enums.SubscriptionTier;
            name: string;
            monthlyPrice: import("@prisma/client/runtime/library").Decimal;
            maxTables: number;
            maxStaff: number;
            commissionRate: import("@prisma/client/runtime/library").Decimal;
            features: import("@prisma/client/runtime/library").JsonValue;
            createdAt: Date;
        };
    } & {
        id: string;
        name: string;
        createdAt: Date;
        phone: string;
        isActive: boolean;
        updatedAt: Date;
        slug: string;
        description: string | null;
        logoUrl: string | null;
        address: string;
        currencySymbol: string;
        vatPercentage: import("@prisma/client/runtime/library").Decimal;
        defaultDeliveryFee: import("@prisma/client/runtime/library").Decimal;
        planId: string;
        subscriptionStatus: import(".prisma/client").$Enums.SubscriptionStatus;
        subscriptionEndsAt: Date;
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    findPlanByTier(tier: any): import(".prisma/client").Prisma.Prisma__SubscriptionPlanClient<{
        id: string;
        tier: import(".prisma/client").$Enums.SubscriptionTier;
        name: string;
        monthlyPrice: import("@prisma/client/runtime/library").Decimal;
        maxTables: number;
        maxStaff: number;
        commissionRate: import("@prisma/client/runtime/library").Decimal;
        features: import("@prisma/client/runtime/library").JsonValue;
        createdAt: Date;
    } | null, null, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    createTransaction(data: {
        restaurantId: string;
        orderId?: string;
        type: TransactionType;
        gateway: string;
        gatewayTrxId: string;
        grossAmount: number;
        platformFee: number;
        netRestaurantAmount: number;
        rawGatewayResponse?: any;
    }): import(".prisma/client").Prisma.Prisma__PaymentTransactionClient<{
        id: string;
        createdAt: Date;
        restaurantId: string;
        status: import(".prisma/client").$Enums.PaymentStatus;
        type: import(".prisma/client").$Enums.TransactionType;
        grossAmount: import("@prisma/client/runtime/library").Decimal;
        platformFee: import("@prisma/client/runtime/library").Decimal;
        orderId: string | null;
        gateway: string;
        gatewayTrxId: string;
        netRestaurantAmount: import("@prisma/client/runtime/library").Decimal;
        rawGatewayResponse: import("@prisma/client/runtime/library").JsonValue | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    findTransactionByGatewayTrxId(gatewayTrxId: string): import(".prisma/client").Prisma.Prisma__PaymentTransactionClient<({
        restaurant: {
            plan: {
                id: string;
                tier: import(".prisma/client").$Enums.SubscriptionTier;
                name: string;
                monthlyPrice: import("@prisma/client/runtime/library").Decimal;
                maxTables: number;
                maxStaff: number;
                commissionRate: import("@prisma/client/runtime/library").Decimal;
                features: import("@prisma/client/runtime/library").JsonValue;
                createdAt: Date;
            };
        } & {
            id: string;
            name: string;
            createdAt: Date;
            phone: string;
            isActive: boolean;
            updatedAt: Date;
            slug: string;
            description: string | null;
            logoUrl: string | null;
            address: string;
            currencySymbol: string;
            vatPercentage: import("@prisma/client/runtime/library").Decimal;
            defaultDeliveryFee: import("@prisma/client/runtime/library").Decimal;
            planId: string;
            subscriptionStatus: import(".prisma/client").$Enums.SubscriptionStatus;
            subscriptionEndsAt: Date;
        };
        order: {
            id: string;
            createdAt: Date;
            restaurantId: string;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.OrderStatus;
            orderType: import(".prisma/client").$Enums.OrderType;
            tableId: string | null;
            discountAmount: import("@prisma/client/runtime/library").Decimal;
            paymentMethod: import(".prisma/client").$Enums.PaymentMethod;
            customerName: string | null;
            customerPhone: string | null;
            deliveryAddress: string | null;
            kitchenNotes: string | null;
            offlineClientUuid: string | null;
            riderId: string | null;
            orderNumber: string;
            waiterId: string | null;
            subtotal: import("@prisma/client/runtime/library").Decimal;
            vatAmount: import("@prisma/client/runtime/library").Decimal;
            deliveryFee: import("@prisma/client/runtime/library").Decimal;
            platformCommission: import("@prisma/client/runtime/library").Decimal;
            totalAmount: import("@prisma/client/runtime/library").Decimal;
            paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
            deliveryOtp: string | null;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        restaurantId: string;
        status: import(".prisma/client").$Enums.PaymentStatus;
        type: import(".prisma/client").$Enums.TransactionType;
        grossAmount: import("@prisma/client/runtime/library").Decimal;
        platformFee: import("@prisma/client/runtime/library").Decimal;
        orderId: string | null;
        gateway: string;
        gatewayTrxId: string;
        netRestaurantAmount: import("@prisma/client/runtime/library").Decimal;
        rawGatewayResponse: import("@prisma/client/runtime/library").JsonValue | null;
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    markOrderPaymentPaid(params: {
        transactionId: string;
        orderId: string;
        platformFee: number;
        netRestaurantAmount: number;
        rawGatewayResponse: any;
    }): Promise<{
        trx: {
            id: string;
            createdAt: Date;
            restaurantId: string;
            status: import(".prisma/client").$Enums.PaymentStatus;
            type: import(".prisma/client").$Enums.TransactionType;
            grossAmount: import("@prisma/client/runtime/library").Decimal;
            platformFee: import("@prisma/client/runtime/library").Decimal;
            orderId: string | null;
            gateway: string;
            gatewayTrxId: string;
            netRestaurantAmount: import("@prisma/client/runtime/library").Decimal;
            rawGatewayResponse: import("@prisma/client/runtime/library").JsonValue | null;
        };
        order: {
            table: {
                id: string;
                createdAt: Date;
                restaurantId: string;
                qrToken: string;
                tableNumber: string;
                floorName: string;
                capacity: number;
                status: import(".prisma/client").$Enums.TableStatus;
            } | null;
            items: {
                id: string;
                orderId: string;
                menuItemId: string;
                quantity: number;
                selectedVariant: import("@prisma/client/runtime/library").JsonValue | null;
                selectedAddons: import("@prisma/client/runtime/library").JsonValue;
                specialNotes: string | null;
                itemNameSnapshot: string;
                unitPrice: import("@prisma/client/runtime/library").Decimal;
                costSnapshot: import("@prisma/client/runtime/library").Decimal;
                isPrepared: boolean;
            }[];
        } & {
            id: string;
            createdAt: Date;
            restaurantId: string;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.OrderStatus;
            orderType: import(".prisma/client").$Enums.OrderType;
            tableId: string | null;
            discountAmount: import("@prisma/client/runtime/library").Decimal;
            paymentMethod: import(".prisma/client").$Enums.PaymentMethod;
            customerName: string | null;
            customerPhone: string | null;
            deliveryAddress: string | null;
            kitchenNotes: string | null;
            offlineClientUuid: string | null;
            riderId: string | null;
            orderNumber: string;
            waiterId: string | null;
            subtotal: import("@prisma/client/runtime/library").Decimal;
            vatAmount: import("@prisma/client/runtime/library").Decimal;
            deliveryFee: import("@prisma/client/runtime/library").Decimal;
            platformCommission: import("@prisma/client/runtime/library").Decimal;
            totalAmount: import("@prisma/client/runtime/library").Decimal;
            paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
            deliveryOtp: string | null;
        };
    }>;
    markSubscriptionPaymentPaid(params: {
        transactionId: string;
        restaurantId: string;
        planId?: string;
        newSubscriptionEndsAt: Date;
        rawGatewayResponse: any;
    }): Promise<{
        trx: {
            id: string;
            createdAt: Date;
            restaurantId: string;
            status: import(".prisma/client").$Enums.PaymentStatus;
            type: import(".prisma/client").$Enums.TransactionType;
            grossAmount: import("@prisma/client/runtime/library").Decimal;
            platformFee: import("@prisma/client/runtime/library").Decimal;
            orderId: string | null;
            gateway: string;
            gatewayTrxId: string;
            netRestaurantAmount: import("@prisma/client/runtime/library").Decimal;
            rawGatewayResponse: import("@prisma/client/runtime/library").JsonValue | null;
        };
        restaurant: {
            plan: {
                id: string;
                tier: import(".prisma/client").$Enums.SubscriptionTier;
                name: string;
                monthlyPrice: import("@prisma/client/runtime/library").Decimal;
                maxTables: number;
                maxStaff: number;
                commissionRate: import("@prisma/client/runtime/library").Decimal;
                features: import("@prisma/client/runtime/library").JsonValue;
                createdAt: Date;
            };
        } & {
            id: string;
            name: string;
            createdAt: Date;
            phone: string;
            isActive: boolean;
            updatedAt: Date;
            slug: string;
            description: string | null;
            logoUrl: string | null;
            address: string;
            currencySymbol: string;
            vatPercentage: import("@prisma/client/runtime/library").Decimal;
            defaultDeliveryFee: import("@prisma/client/runtime/library").Decimal;
            planId: string;
            subscriptionStatus: import(".prisma/client").$Enums.SubscriptionStatus;
            subscriptionEndsAt: Date;
        };
    }>;
}

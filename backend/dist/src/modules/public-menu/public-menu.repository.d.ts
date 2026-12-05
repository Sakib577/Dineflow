import { OrderType, PaymentMethod } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { ComputedOrderLine } from '../../common/utils/order-calculator.util';
export declare class PublicMenuRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAllPlans(): import(".prisma/client").Prisma.PrismaPromise<{
        id: string;
        tier: import(".prisma/client").$Enums.SubscriptionTier;
        name: string;
        monthlyPrice: import("@prisma/client/runtime/library").Decimal;
        maxTables: number;
        maxStaff: number;
        commissionRate: import("@prisma/client/runtime/library").Decimal;
        features: import("@prisma/client/runtime/library").JsonValue;
        createdAt: Date;
    }[]>;
    findRestaurantBySlug(slug: string): import(".prisma/client").Prisma.Prisma__RestaurantClient<({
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
    findTableByQrToken(restaurantId: string, qrToken: string): import(".prisma/client").Prisma.Prisma__TableClient<{
        id: string;
        createdAt: Date;
        restaurantId: string;
        qrToken: string;
        tableNumber: string;
        floorName: string;
        capacity: number;
        status: import(".prisma/client").$Enums.TableStatus;
    } | null, null, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    findActiveCategoriesWithItems(restaurantId: string): import(".prisma/client").Prisma.PrismaPromise<({
        menuItems: {
            id: string;
            name: string;
            createdAt: Date;
            restaurantId: string;
            updatedAt: Date;
            description: string | null;
            price: import("@prisma/client/runtime/library").Decimal;
            costPrice: import("@prisma/client/runtime/library").Decimal;
            imageUrl: string | null;
            isVeg: boolean;
            isAvailable: boolean;
            prepTimeMins: number;
            variants: import("@prisma/client/runtime/library").JsonValue;
            addons: import("@prisma/client/runtime/library").JsonValue;
            categoryId: string;
        }[];
    } & {
        id: string;
        name: string;
        createdAt: Date;
        restaurantId: string;
        isActive: boolean;
        sortOrder: number;
    })[]>;
    findMenuItemsByIds(restaurantId: string, ids: string[]): import(".prisma/client").Prisma.PrismaPromise<{
        id: string;
        name: string;
        createdAt: Date;
        restaurantId: string;
        updatedAt: Date;
        description: string | null;
        price: import("@prisma/client/runtime/library").Decimal;
        costPrice: import("@prisma/client/runtime/library").Decimal;
        imageUrl: string | null;
        isVeg: boolean;
        isAvailable: boolean;
        prepTimeMins: number;
        variants: import("@prisma/client/runtime/library").JsonValue;
        addons: import("@prisma/client/runtime/library").JsonValue;
        categoryId: string;
    }[]>;
    createPublicOrder(params: {
        orderNumber: string;
        restaurantId: string;
        tableId: string | null;
        orderType: OrderType;
        subtotal: number;
        discountAmount: number;
        vatAmount: number;
        deliveryFee: number;
        totalAmount: number;
        paymentMethod: PaymentMethod;
        customerName?: string;
        customerPhone?: string;
        deliveryAddress?: string;
        deliveryOtp: string | null;
        kitchenNotes?: string;
        lines: ComputedOrderLine[];
    }): Promise<{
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
            items: ({
                menuItem: {
                    prepTimeMins: number;
                };
            } & {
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
            })[];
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
        updatedTable: any;
    }>;
    findOrderForTracking(id: string): import(".prisma/client").Prisma.Prisma__OrderClient<({
        restaurant: {
            id: string;
            name: string;
            phone: string;
            slug: string;
            currencySymbol: string;
        };
        table: {
            tableNumber: string;
            floorName: string;
        } | null;
        items: ({
            menuItem: {
                prepTimeMins: number;
            };
        } & {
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
        })[];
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
}

import { SubscriptionTier } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
export declare class AuthRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findUserByEmail(email: string): import(".prisma/client").Prisma.Prisma__UserClient<({
        restaurant: ({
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
        }) | null;
    } & {
        id: string;
        name: string;
        createdAt: Date;
        email: string;
        restaurantId: string | null;
        phone: string | null;
        passwordHash: string;
        role: import(".prisma/client").$Enums.Role;
        isActive: boolean;
        updatedAt: Date;
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    findUserById(id: string): import(".prisma/client").Prisma.Prisma__UserClient<({
        restaurant: ({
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
        }) | null;
    } & {
        id: string;
        name: string;
        createdAt: Date;
        email: string;
        restaurantId: string | null;
        phone: string | null;
        passwordHash: string;
        role: import(".prisma/client").$Enums.Role;
        isActive: boolean;
        updatedAt: Date;
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    findPlanByTier(tier: SubscriptionTier): import(".prisma/client").Prisma.Prisma__SubscriptionPlanClient<{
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
    findRestaurantBySlug(slug: string): import(".prisma/client").Prisma.Prisma__RestaurantClient<{
        id: string;
    } | null, null, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    createRestaurantWithOwner(params: {
        restaurantName: string;
        slug: string;
        address: string;
        phone: string;
        planId: string;
        subscriptionEndsAt: Date;
        ownerName: string;
        email: string;
        passwordHash: string;
    }): Promise<{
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
        user: {
            id: string;
            name: string;
            createdAt: Date;
            email: string;
            restaurantId: string | null;
            phone: string | null;
            passwordHash: string;
            role: import(".prisma/client").$Enums.Role;
            isActive: boolean;
            updatedAt: Date;
        };
    }>;
}

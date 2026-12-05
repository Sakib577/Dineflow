import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { ListRestaurantsQueryDto, UpdatePlanDto, UpdateRestaurantStatusDto } from './dto/admin.dto';
export declare class AdminRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getOverviewStats(): Promise<{
        totalRestaurants: number;
        activeSubscriptions: number;
        trialRestaurants: number;
        activeRestaurantsWithPlan: ({
            plan: {
                monthlyPrice: Prisma.Decimal;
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
            vatPercentage: Prisma.Decimal;
            defaultDeliveryFee: Prisma.Decimal;
            planId: string;
            subscriptionStatus: import(".prisma/client").$Enums.SubscriptionStatus;
            subscriptionEndsAt: Date;
        })[];
        orderTrxAgg: Prisma.GetPaymentTransactionAggregateType<{
            where: {
                type: "ORDER_PAYMENT";
                status: "PAID";
            };
            _sum: {
                grossAmount: true;
                platformFee: true;
            };
        }>;
        recentOrderTrx: {
            createdAt: Date;
            type: import(".prisma/client").$Enums.TransactionType;
            grossAmount: Prisma.Decimal;
            platformFee: Prisma.Decimal;
        }[];
    }>;
    findRestaurants(query: ListRestaurantsQueryDto): Promise<{
        items: ({
            plan: {
                id: string;
                tier: import(".prisma/client").$Enums.SubscriptionTier;
                name: string;
                monthlyPrice: Prisma.Decimal;
                maxTables: number;
                maxStaff: number;
                commissionRate: Prisma.Decimal;
                features: Prisma.JsonValue;
                createdAt: Date;
            };
            _count: {
                users: number;
                tables: number;
                orders: number;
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
            vatPercentage: Prisma.Decimal;
            defaultDeliveryFee: Prisma.Decimal;
            planId: string;
            subscriptionStatus: import(".prisma/client").$Enums.SubscriptionStatus;
            subscriptionEndsAt: Date;
        })[];
        total: number;
        page: number;
        limit: number;
    }>;
    findRestaurantById(id: string): Prisma.Prisma__RestaurantClient<{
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
        vatPercentage: Prisma.Decimal;
        defaultDeliveryFee: Prisma.Decimal;
        planId: string;
        subscriptionStatus: import(".prisma/client").$Enums.SubscriptionStatus;
        subscriptionEndsAt: Date;
    } | null, null, import("@prisma/client/runtime/library").DefaultArgs, Prisma.PrismaClientOptions>;
    updateRestaurantStatus(id: string, dto: UpdateRestaurantStatusDto): Prisma.Prisma__RestaurantClient<{
        plan: {
            id: string;
            tier: import(".prisma/client").$Enums.SubscriptionTier;
            name: string;
            monthlyPrice: Prisma.Decimal;
            maxTables: number;
            maxStaff: number;
            commissionRate: Prisma.Decimal;
            features: Prisma.JsonValue;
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
        vatPercentage: Prisma.Decimal;
        defaultDeliveryFee: Prisma.Decimal;
        planId: string;
        subscriptionStatus: import(".prisma/client").$Enums.SubscriptionStatus;
        subscriptionEndsAt: Date;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, Prisma.PrismaClientOptions>;
    findAllPlans(): Prisma.PrismaPromise<{
        id: string;
        tier: import(".prisma/client").$Enums.SubscriptionTier;
        name: string;
        monthlyPrice: Prisma.Decimal;
        maxTables: number;
        maxStaff: number;
        commissionRate: Prisma.Decimal;
        features: Prisma.JsonValue;
        createdAt: Date;
    }[]>;
    findPlanById(id: string): Prisma.Prisma__SubscriptionPlanClient<{
        id: string;
        tier: import(".prisma/client").$Enums.SubscriptionTier;
        name: string;
        monthlyPrice: Prisma.Decimal;
        maxTables: number;
        maxStaff: number;
        commissionRate: Prisma.Decimal;
        features: Prisma.JsonValue;
        createdAt: Date;
    } | null, null, import("@prisma/client/runtime/library").DefaultArgs, Prisma.PrismaClientOptions>;
    updatePlan(id: string, dto: UpdatePlanDto): Prisma.Prisma__SubscriptionPlanClient<{
        id: string;
        tier: import(".prisma/client").$Enums.SubscriptionTier;
        name: string;
        monthlyPrice: Prisma.Decimal;
        maxTables: number;
        maxStaff: number;
        commissionRate: Prisma.Decimal;
        features: Prisma.JsonValue;
        createdAt: Date;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, Prisma.PrismaClientOptions>;
}

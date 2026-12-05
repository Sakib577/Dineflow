import { AdminService } from './admin.service';
import { ListRestaurantsQueryDto, UpdatePlanDto, UpdateRestaurantStatusDto } from './dto/admin.dto';
export declare class AdminController {
    private readonly adminService;
    constructor(adminService: AdminService);
    getOverview(): Promise<{
        totalRestaurants: number;
        activeSubscriptions: number;
        trialRestaurants: number;
        mrr: number;
        totalPlatformCommission: number;
        totalGmv: number;
        monthlyRevenueChart: {
            month: string;
            gmv: number;
            commission: number;
            subscriptions: number;
        }[];
    }>;
    listRestaurants(query: ListRestaurantsQueryDto): Promise<{
        data: ({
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
            vatPercentage: import("@prisma/client/runtime/library").Decimal;
            defaultDeliveryFee: import("@prisma/client/runtime/library").Decimal;
            planId: string;
            subscriptionStatus: import(".prisma/client").$Enums.SubscriptionStatus;
            subscriptionEndsAt: Date;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    updateRestaurantStatus(id: string, dto: UpdateRestaurantStatusDto): Promise<{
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
    }>;
    listPlans(): import(".prisma/client").Prisma.PrismaPromise<{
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
    updatePlan(id: string, dto: UpdatePlanDto): Promise<{
        id: string;
        tier: import(".prisma/client").$Enums.SubscriptionTier;
        name: string;
        monthlyPrice: import("@prisma/client/runtime/library").Decimal;
        maxTables: number;
        maxStaff: number;
        commissionRate: import("@prisma/client/runtime/library").Decimal;
        features: import("@prisma/client/runtime/library").JsonValue;
        createdAt: Date;
    }>;
}

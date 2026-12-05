import { AuthService } from './auth.service';
import { LoginDto, RefreshTokenDto, RegisterRestaurantDto } from './dto/auth.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    registerRestaurant(dto: RegisterRestaurantDto): Promise<{
        user: any;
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
        accessToken: string;
        refreshToken: string;
    }>;
    login(dto: LoginDto): Promise<{
        user: any;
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
        accessToken: string;
        refreshToken: string;
    }>;
    refresh(dto: RefreshTokenDto): Promise<{
        accessToken: string;
    }>;
    getMe(userId: string): Promise<{
        user: any;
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
    }>;
}

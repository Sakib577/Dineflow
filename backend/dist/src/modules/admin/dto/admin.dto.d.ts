import { SubscriptionStatus } from '@prisma/client';
export declare class ListRestaurantsQueryDto {
    search?: string;
    subscriptionStatus?: SubscriptionStatus;
    page?: number;
    limit?: number;
}
export declare class UpdateRestaurantStatusDto {
    subscriptionStatus?: SubscriptionStatus;
    isActive?: boolean;
}
export declare class UpdatePlanDto {
    name?: string;
    monthlyPrice?: number;
    maxTables?: number;
    maxStaff?: number;
    commissionRate?: number;
}

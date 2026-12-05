import { SubscriptionTier } from '@prisma/client';
export declare class RegisterRestaurantDto {
    restaurantName: string;
    address: string;
    phone: string;
    ownerName: string;
    email: string;
    password: string;
    planTier?: SubscriptionTier;
}
export declare class LoginDto {
    email: string;
    password: string;
}
export declare class RefreshTokenDto {
    refreshToken: string;
}

import { ConfigService } from '@nestjs/config';
import { Strategy } from 'passport-jwt';
import { Role } from '@prisma/client';
export interface TokenPayload {
    sub: string;
    email: string;
    role: Role;
    restaurantId: string | null;
}
declare const JwtStrategy_base: new (...args: any[]) => Strategy;
export declare class JwtStrategy extends JwtStrategy_base {
    constructor(configService: ConfigService);
    validate(payload: TokenPayload): Promise<{
        userId: string;
        email: string;
        role: import(".prisma/client").$Enums.Role;
        restaurantId: string | null;
    }>;
}
export {};

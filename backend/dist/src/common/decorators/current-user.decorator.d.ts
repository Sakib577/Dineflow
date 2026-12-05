import { Role } from '@prisma/client';
export interface JwtUserPayload {
    userId: string;
    email: string;
    role: Role;
    restaurantId: string | null;
}
export declare const CurrentUser: (...dataOrPipes: (import("@nestjs/common").PipeTransform<any, any> | import("@nestjs/common").Type<import("@nestjs/common").PipeTransform<any, any>> | keyof JwtUserPayload | undefined)[]) => ParameterDecorator;

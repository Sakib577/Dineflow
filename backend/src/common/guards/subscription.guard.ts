import {
  Injectable,
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Role, SubscriptionStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class SubscriptionGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const method = (request.method || 'GET').toUpperCase();

    // Allow all GET read routes
    if (method === 'GET') {
      return true;
    }

    // Allow subscription renewal initiation
    const url: string = request.originalUrl || request.url || '';
    if (url.includes('/payments/initiate-subscription')) {
      return true;
    }

    const user = request.user;
    if (!user || user.role === Role.SUPER_ADMIN || !user.restaurantId) {
      return true;
    }

    const restaurant = await this.prisma.restaurant.findUnique({
      where: { id: user.restaurantId },
      select: {
        subscriptionStatus: true,
        subscriptionEndsAt: true,
        isActive: true,
      },
    });

    if (!restaurant || !restaurant.isActive) {
      throw new HttpException(
        {
          statusCode: HttpStatus.PAYMENT_REQUIRED,
          message: 'Restaurant account is inactive or suspended.',
          errorCode: 'SUBSCRIPTION_EXPIRED',
        },
        HttpStatus.PAYMENT_REQUIRED,
      );
    }

    const isExpired =
      restaurant.subscriptionStatus === SubscriptionStatus.PAST_DUE ||
      restaurant.subscriptionStatus === SubscriptionStatus.SUSPENDED ||
      new Date(restaurant.subscriptionEndsAt).getTime() < Date.now();

    if (isExpired) {
      throw new HttpException(
        {
          statusCode: HttpStatus.PAYMENT_REQUIRED,
          message:
            'Your subscription has expired or is past due. Please renew to continue.',
          errorCode: 'SUBSCRIPTION_EXPIRED',
        },
        HttpStatus.PAYMENT_REQUIRED,
      );
    }

    return true;
  }
}

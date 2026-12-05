import { Injectable } from '@nestjs/common';
import {
  PaymentMethod,
  PaymentStatus,
  SubscriptionStatus,
  TransactionType,
} from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class PaymentsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findOrderWithRestaurant(orderId: string) {
    return this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        restaurant: { include: { plan: true } },
      },
    });
  }

  findRestaurantWithPlan(restaurantId: string) {
    return this.prisma.restaurant.findUnique({
      where: { id: restaurantId },
      include: { plan: true },
    });
  }

  findPlanByTier(tier: any) {
    return this.prisma.subscriptionPlan.findUnique({ where: { tier } });
  }

  createTransaction(data: {
    restaurantId: string;
    orderId?: string;
    type: TransactionType;
    gateway: string;
    gatewayTrxId: string;
    grossAmount: number;
    platformFee: number;
    netRestaurantAmount: number;
    rawGatewayResponse?: any;
  }) {
    return this.prisma.paymentTransaction.create({
      data: {
        ...data,
        status: PaymentStatus.UNPAID,
      },
    });
  }

  findTransactionByGatewayTrxId(gatewayTrxId: string) {
    return this.prisma.paymentTransaction.findUnique({
      where: { gatewayTrxId },
      include: {
        order: true,
        restaurant: { include: { plan: true } },
      },
    });
  }

  async markOrderPaymentPaid(params: {
    transactionId: string;
    orderId: string;
    platformFee: number;
    netRestaurantAmount: number;
    rawGatewayResponse: any;
  }) {
    return this.prisma.$transaction(async (tx) => {
      const trx = await tx.paymentTransaction.update({
        where: { id: params.transactionId },
        data: {
          status: PaymentStatus.PAID,
          platformFee: params.platformFee,
          netRestaurantAmount: params.netRestaurantAmount,
          rawGatewayResponse: params.rawGatewayResponse,
        },
      });

      const order = await tx.order.update({
        where: { id: params.orderId },
        data: {
          paymentMethod: PaymentMethod.ONLINE,
          paymentStatus: PaymentStatus.PAID,
          platformCommission: params.platformFee,
        },
        include: {
          items: true,
          table: true,
        },
      });

      return { trx, order };
    });
  }

  async markSubscriptionPaymentPaid(params: {
    transactionId: string;
    restaurantId: string;
    planId?: string;
    newSubscriptionEndsAt: Date;
    rawGatewayResponse: any;
  }) {
    return this.prisma.$transaction(async (tx) => {
      const trx = await tx.paymentTransaction.update({
        where: { id: params.transactionId },
        data: {
          status: PaymentStatus.PAID,
          rawGatewayResponse: params.rawGatewayResponse,
        },
      });

      const restaurant = await tx.restaurant.update({
        where: { id: params.restaurantId },
        data: {
          subscriptionStatus: SubscriptionStatus.ACTIVE,
          subscriptionEndsAt: params.newSubscriptionEndsAt,
          isActive: true,
          ...(params.planId ? { planId: params.planId } : {}),
        },
        include: { plan: true },
      });

      return { trx, restaurant };
    });
  }
}

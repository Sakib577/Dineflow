import { Injectable } from '@nestjs/common';
import {
  PaymentStatus,
  Prisma,
  SubscriptionStatus,
  TransactionType,
} from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import {
  ListRestaurantsQueryDto,
  UpdatePlanDto,
  UpdateRestaurantStatusDto,
} from './dto/admin.dto';

@Injectable()
export class AdminRepository {
  constructor(private readonly prisma: PrismaService) {}

  async getOverviewStats() {
    const [
      totalRestaurants,
      activeSubscriptions,
      trialRestaurants,
      activeRestaurantsWithPlan,
      orderTrxAgg,
      recentOrderTrx,
    ] = await Promise.all([
      this.prisma.restaurant.count(),
      this.prisma.restaurant.count({
        where: { subscriptionStatus: SubscriptionStatus.ACTIVE },
      }),
      this.prisma.restaurant.count({
        where: { subscriptionStatus: SubscriptionStatus.TRIAL },
      }),
      this.prisma.restaurant.findMany({
        where: { subscriptionStatus: SubscriptionStatus.ACTIVE, isActive: true },
        include: { plan: { select: { monthlyPrice: true } } },
      }),
      this.prisma.paymentTransaction.aggregate({
        where: {
          type: TransactionType.ORDER_PAYMENT,
          status: PaymentStatus.PAID,
        },
        _sum: {
          grossAmount: true,
          platformFee: true,
        },
      }),
      this.prisma.paymentTransaction.findMany({
        where: {
          status: PaymentStatus.PAID,
          createdAt: {
            gte: new Date(new Date().setMonth(new Date().getMonth() - 5)),
          },
        },
        select: {
          type: true,
          grossAmount: true,
          platformFee: true,
          createdAt: true,
        },
      }),
    ]);

    return {
      totalRestaurants,
      activeSubscriptions,
      trialRestaurants,
      activeRestaurantsWithPlan,
      orderTrxAgg,
      recentOrderTrx,
    };
  }

  async findRestaurants(query: ListRestaurantsQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.RestaurantWhereInput = {
      ...(query.subscriptionStatus
        ? { subscriptionStatus: query.subscriptionStatus }
        : {}),
      ...(query.search
        ? {
            OR: [
              { name: { contains: query.search, mode: 'insensitive' } },
              { slug: { contains: query.search, mode: 'insensitive' } },
              { phone: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.restaurant.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          plan: true,
          _count: {
            select: { users: true, tables: true, orders: true },
          },
        },
      }),
      this.prisma.restaurant.count({ where }),
    ]);

    return { items, total, page, limit };
  }

  findRestaurantById(id: string) {
    return this.prisma.restaurant.findUnique({ where: { id } });
  }

  updateRestaurantStatus(id: string, dto: UpdateRestaurantStatusDto) {
    return this.prisma.restaurant.update({
      where: { id },
      data: {
        ...(dto.subscriptionStatus !== undefined
          ? { subscriptionStatus: dto.subscriptionStatus }
          : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      },
      include: { plan: true },
    });
  }

  findAllPlans() {
    return this.prisma.subscriptionPlan.findMany({
      orderBy: { monthlyPrice: 'asc' },
    });
  }

  findPlanById(id: string) {
    return this.prisma.subscriptionPlan.findUnique({ where: { id } });
  }

  updatePlan(id: string, dto: UpdatePlanDto) {
    return this.prisma.subscriptionPlan.update({
      where: { id },
      data: dto,
    });
  }
}

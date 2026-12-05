import { Injectable } from '@nestjs/common';
import {
  Role,
  SubscriptionStatus,
  SubscriptionTier,
} from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  findUserByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: {
        restaurant: {
          include: { plan: true },
        },
      },
    });
  }

  findUserById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: {
        restaurant: {
          include: { plan: true },
        },
      },
    });
  }

  findPlanByTier(tier: SubscriptionTier) {
    return this.prisma.subscriptionPlan.findUnique({
      where: { tier },
    });
  }

  findRestaurantBySlug(slug: string) {
    return this.prisma.restaurant.findUnique({
      where: { slug },
      select: { id: true },
    });
  }

  createRestaurantWithOwner(params: {
    restaurantName: string;
    slug: string;
    address: string;
    phone: string;
    planId: string;
    subscriptionEndsAt: Date;
    ownerName: string;
    email: string;
    passwordHash: string;
  }) {
    return this.prisma.$transaction(async (tx) => {
      const restaurant = await tx.restaurant.create({
        data: {
          name: params.restaurantName,
          slug: params.slug,
          address: params.address,
          phone: params.phone,
          planId: params.planId,
          subscriptionStatus: SubscriptionStatus.TRIAL,
          subscriptionEndsAt: params.subscriptionEndsAt,
          isActive: true,
        },
        include: { plan: true },
      });

      const user = await tx.user.create({
        data: {
          restaurantId: restaurant.id,
          name: params.ownerName,
          email: params.email.toLowerCase(),
          phone: params.phone,
          passwordHash: params.passwordHash,
          role: Role.OWNER,
          isActive: true,
        },
      });

      return { restaurant, user };
    });
  }
}

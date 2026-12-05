import { Injectable, NotFoundException } from '@nestjs/common';
import { TransactionType } from '@prisma/client';
import { AdminRepository } from './admin.repository';
import {
  ListRestaurantsQueryDto,
  UpdatePlanDto,
  UpdateRestaurantStatusDto,
} from './dto/admin.dto';

@Injectable()
export class AdminService {
  constructor(private readonly adminRepo: AdminRepository) {}

  async getOverview() {
    const raw = await this.adminRepo.getOverviewStats();

    const mrr = raw.activeRestaurantsWithPlan.reduce(
      (sum, r) => sum + Number(r.plan.monthlyPrice),
      0,
    );
    const totalGmv = Number(raw.orderTrxAgg._sum.grossAmount ?? 0);
    const totalPlatformCommission = Number(
      raw.orderTrxAgg._sum.platformFee ?? 0,
    );

    const monthMap = new Map<
      string,
      { month: string; gmv: number; commission: number; subscriptions: number }
    >();
    for (const trx of raw.recentOrderTrx) {
      const monthKey = trx.createdAt.toISOString().slice(0, 7);
      const entry = monthMap.get(monthKey) ?? {
        month: monthKey,
        gmv: 0,
        commission: 0,
        subscriptions: 0,
      };
      if (trx.type === TransactionType.ORDER_PAYMENT) {
        entry.gmv += Number(trx.grossAmount);
        entry.commission += Number(trx.platformFee);
      } else {
        entry.subscriptions += Number(trx.grossAmount);
      }
      monthMap.set(monthKey, entry);
    }

    const monthlyRevenueChart = Array.from(monthMap.values()).sort((a, b) =>
      a.month.localeCompare(b.month),
    );

    return {
      totalRestaurants: raw.totalRestaurants,
      activeSubscriptions: raw.activeSubscriptions,
      trialRestaurants: raw.trialRestaurants,
      mrr: Math.round(mrr * 100) / 100,
      totalPlatformCommission: Math.round(totalPlatformCommission * 100) / 100,
      totalGmv: Math.round(totalGmv * 100) / 100,
      monthlyRevenueChart,
    };
  }

  async listRestaurants(query: ListRestaurantsQueryDto) {
    const result = await this.adminRepo.findRestaurants(query);
    return {
      data: result.items,
      meta: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: Math.ceil(result.total / result.limit),
      },
    };
  }

  async updateRestaurantStatus(id: string, dto: UpdateRestaurantStatusDto) {
    const existing = await this.adminRepo.findRestaurantById(id);
    if (!existing) {
      throw new NotFoundException('Restaurant not found');
    }
    return this.adminRepo.updateRestaurantStatus(id, dto);
  }

  listPlans() {
    return this.adminRepo.findAllPlans();
  }

  async updatePlan(id: string, dto: UpdatePlanDto) {
    const existing = await this.adminRepo.findPlanById(id);
    if (!existing) {
      throw new NotFoundException('Subscription plan not found');
    }
    return this.adminRepo.updatePlan(id, dto);
  }
}

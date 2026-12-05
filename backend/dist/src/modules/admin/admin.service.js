"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const admin_repository_1 = require("./admin.repository");
let AdminService = class AdminService {
    adminRepo;
    constructor(adminRepo) {
        this.adminRepo = adminRepo;
    }
    async getOverview() {
        const raw = await this.adminRepo.getOverviewStats();
        const mrr = raw.activeRestaurantsWithPlan.reduce((sum, r) => sum + Number(r.plan.monthlyPrice), 0);
        const totalGmv = Number(raw.orderTrxAgg._sum.grossAmount ?? 0);
        const totalPlatformCommission = Number(raw.orderTrxAgg._sum.platformFee ?? 0);
        const monthMap = new Map();
        for (const trx of raw.recentOrderTrx) {
            const monthKey = trx.createdAt.toISOString().slice(0, 7);
            const entry = monthMap.get(monthKey) ?? {
                month: monthKey,
                gmv: 0,
                commission: 0,
                subscriptions: 0,
            };
            if (trx.type === client_1.TransactionType.ORDER_PAYMENT) {
                entry.gmv += Number(trx.grossAmount);
                entry.commission += Number(trx.platformFee);
            }
            else {
                entry.subscriptions += Number(trx.grossAmount);
            }
            monthMap.set(monthKey, entry);
        }
        const monthlyRevenueChart = Array.from(monthMap.values()).sort((a, b) => a.month.localeCompare(b.month));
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
    async listRestaurants(query) {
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
    async updateRestaurantStatus(id, dto) {
        const existing = await this.adminRepo.findRestaurantById(id);
        if (!existing) {
            throw new common_1.NotFoundException('Restaurant not found');
        }
        return this.adminRepo.updateRestaurantStatus(id, dto);
    }
    listPlans() {
        return this.adminRepo.findAllPlans();
    }
    async updatePlan(id, dto) {
        const existing = await this.adminRepo.findPlanById(id);
        if (!existing) {
            throw new common_1.NotFoundException('Subscription plan not found');
        }
        return this.adminRepo.updatePlan(id, dto);
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [admin_repository_1.AdminRepository])
], AdminService);
//# sourceMappingURL=admin.service.js.map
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
exports.AdminRepository = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../../prisma/prisma.service");
let AdminRepository = class AdminRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getOverviewStats() {
        const [totalRestaurants, activeSubscriptions, trialRestaurants, activeRestaurantsWithPlan, orderTrxAgg, recentOrderTrx,] = await Promise.all([
            this.prisma.restaurant.count(),
            this.prisma.restaurant.count({
                where: { subscriptionStatus: client_1.SubscriptionStatus.ACTIVE },
            }),
            this.prisma.restaurant.count({
                where: { subscriptionStatus: client_1.SubscriptionStatus.TRIAL },
            }),
            this.prisma.restaurant.findMany({
                where: { subscriptionStatus: client_1.SubscriptionStatus.ACTIVE, isActive: true },
                include: { plan: { select: { monthlyPrice: true } } },
            }),
            this.prisma.paymentTransaction.aggregate({
                where: {
                    type: client_1.TransactionType.ORDER_PAYMENT,
                    status: client_1.PaymentStatus.PAID,
                },
                _sum: {
                    grossAmount: true,
                    platformFee: true,
                },
            }),
            this.prisma.paymentTransaction.findMany({
                where: {
                    status: client_1.PaymentStatus.PAID,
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
    async findRestaurants(query) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 20;
        const skip = (page - 1) * limit;
        const where = {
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
    findRestaurantById(id) {
        return this.prisma.restaurant.findUnique({ where: { id } });
    }
    updateRestaurantStatus(id, dto) {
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
    findPlanById(id) {
        return this.prisma.subscriptionPlan.findUnique({ where: { id } });
    }
    updatePlan(id, dto) {
        return this.prisma.subscriptionPlan.update({
            where: { id },
            data: dto,
        });
    }
};
exports.AdminRepository = AdminRepository;
exports.AdminRepository = AdminRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AdminRepository);
//# sourceMappingURL=admin.repository.js.map
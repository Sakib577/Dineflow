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
exports.PaymentsRepository = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../../prisma/prisma.service");
let PaymentsRepository = class PaymentsRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    findOrderWithRestaurant(orderId) {
        return this.prisma.order.findUnique({
            where: { id: orderId },
            include: {
                restaurant: { include: { plan: true } },
            },
        });
    }
    findRestaurantWithPlan(restaurantId) {
        return this.prisma.restaurant.findUnique({
            where: { id: restaurantId },
            include: { plan: true },
        });
    }
    findPlanByTier(tier) {
        return this.prisma.subscriptionPlan.findUnique({ where: { tier } });
    }
    createTransaction(data) {
        return this.prisma.paymentTransaction.create({
            data: {
                ...data,
                status: client_1.PaymentStatus.UNPAID,
            },
        });
    }
    findTransactionByGatewayTrxId(gatewayTrxId) {
        return this.prisma.paymentTransaction.findUnique({
            where: { gatewayTrxId },
            include: {
                order: true,
                restaurant: { include: { plan: true } },
            },
        });
    }
    async markOrderPaymentPaid(params) {
        return this.prisma.$transaction(async (tx) => {
            const trx = await tx.paymentTransaction.update({
                where: { id: params.transactionId },
                data: {
                    status: client_1.PaymentStatus.PAID,
                    platformFee: params.platformFee,
                    netRestaurantAmount: params.netRestaurantAmount,
                    rawGatewayResponse: params.rawGatewayResponse,
                },
            });
            const order = await tx.order.update({
                where: { id: params.orderId },
                data: {
                    paymentMethod: client_1.PaymentMethod.ONLINE,
                    paymentStatus: client_1.PaymentStatus.PAID,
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
    async markSubscriptionPaymentPaid(params) {
        return this.prisma.$transaction(async (tx) => {
            const trx = await tx.paymentTransaction.update({
                where: { id: params.transactionId },
                data: {
                    status: client_1.PaymentStatus.PAID,
                    rawGatewayResponse: params.rawGatewayResponse,
                },
            });
            const restaurant = await tx.restaurant.update({
                where: { id: params.restaurantId },
                data: {
                    subscriptionStatus: client_1.SubscriptionStatus.ACTIVE,
                    subscriptionEndsAt: params.newSubscriptionEndsAt,
                    isActive: true,
                    ...(params.planId ? { planId: params.planId } : {}),
                },
                include: { plan: true },
            });
            return { trx, restaurant };
        });
    }
};
exports.PaymentsRepository = PaymentsRepository;
exports.PaymentsRepository = PaymentsRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PaymentsRepository);
//# sourceMappingURL=payments.repository.js.map
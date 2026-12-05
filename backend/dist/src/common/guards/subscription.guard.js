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
exports.SubscriptionGuard = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../../prisma/prisma.service");
let SubscriptionGuard = class SubscriptionGuard {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const method = (request.method || 'GET').toUpperCase();
        if (method === 'GET') {
            return true;
        }
        const url = request.originalUrl || request.url || '';
        if (url.includes('/payments/initiate-subscription')) {
            return true;
        }
        const user = request.user;
        if (!user || user.role === client_1.Role.SUPER_ADMIN || !user.restaurantId) {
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
            throw new common_1.HttpException({
                statusCode: common_1.HttpStatus.PAYMENT_REQUIRED,
                message: 'Restaurant account is inactive or suspended.',
                errorCode: 'SUBSCRIPTION_EXPIRED',
            }, common_1.HttpStatus.PAYMENT_REQUIRED);
        }
        const isExpired = restaurant.subscriptionStatus === client_1.SubscriptionStatus.PAST_DUE ||
            restaurant.subscriptionStatus === client_1.SubscriptionStatus.SUSPENDED ||
            new Date(restaurant.subscriptionEndsAt).getTime() < Date.now();
        if (isExpired) {
            throw new common_1.HttpException({
                statusCode: common_1.HttpStatus.PAYMENT_REQUIRED,
                message: 'Your subscription has expired or is past due. Please renew to continue.',
                errorCode: 'SUBSCRIPTION_EXPIRED',
            }, common_1.HttpStatus.PAYMENT_REQUIRED);
        }
        return true;
    }
};
exports.SubscriptionGuard = SubscriptionGuard;
exports.SubscriptionGuard = SubscriptionGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SubscriptionGuard);
//# sourceMappingURL=subscription.guard.js.map
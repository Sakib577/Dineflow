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
exports.AuthRepository = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../../prisma/prisma.service");
let AuthRepository = class AuthRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    findUserByEmail(email) {
        return this.prisma.user.findUnique({
            where: { email: email.toLowerCase() },
            include: {
                restaurant: {
                    include: { plan: true },
                },
            },
        });
    }
    findUserById(id) {
        return this.prisma.user.findUnique({
            where: { id },
            include: {
                restaurant: {
                    include: { plan: true },
                },
            },
        });
    }
    findPlanByTier(tier) {
        return this.prisma.subscriptionPlan.findUnique({
            where: { tier },
        });
    }
    findRestaurantBySlug(slug) {
        return this.prisma.restaurant.findUnique({
            where: { slug },
            select: { id: true },
        });
    }
    createRestaurantWithOwner(params) {
        return this.prisma.$transaction(async (tx) => {
            const restaurant = await tx.restaurant.create({
                data: {
                    name: params.restaurantName,
                    slug: params.slug,
                    address: params.address,
                    phone: params.phone,
                    planId: params.planId,
                    subscriptionStatus: client_1.SubscriptionStatus.TRIAL,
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
                    role: client_1.Role.OWNER,
                    isActive: true,
                },
            });
            return { restaurant, user };
        });
    }
};
exports.AuthRepository = AuthRepository;
exports.AuthRepository = AuthRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AuthRepository);
//# sourceMappingURL=auth.repository.js.map
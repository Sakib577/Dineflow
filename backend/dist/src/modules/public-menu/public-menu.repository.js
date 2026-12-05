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
exports.PublicMenuRepository = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../../prisma/prisma.service");
let PublicMenuRepository = class PublicMenuRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    findAllPlans() {
        return this.prisma.subscriptionPlan.findMany({
            orderBy: { monthlyPrice: 'asc' },
        });
    }
    findRestaurantBySlug(slug) {
        return this.prisma.restaurant.findUnique({
            where: { slug },
            include: { plan: true },
        });
    }
    findTableByQrToken(restaurantId, qrToken) {
        return this.prisma.table.findFirst({
            where: { restaurantId, qrToken },
        });
    }
    findActiveCategoriesWithItems(restaurantId) {
        return this.prisma.category.findMany({
            where: { restaurantId, isActive: true },
            orderBy: { sortOrder: 'asc' },
            include: {
                menuItems: {
                    orderBy: { name: 'asc' },
                },
            },
        });
    }
    findMenuItemsByIds(restaurantId, ids) {
        return this.prisma.menuItem.findMany({
            where: { restaurantId, id: { in: ids } },
        });
    }
    async createPublicOrder(params) {
        return this.prisma.$transaction(async (tx) => {
            const order = await tx.order.create({
                data: {
                    orderNumber: params.orderNumber,
                    restaurantId: params.restaurantId,
                    tableId: params.tableId,
                    orderType: params.orderType,
                    subtotal: params.subtotal,
                    discountAmount: params.discountAmount,
                    vatAmount: params.vatAmount,
                    deliveryFee: params.deliveryFee,
                    totalAmount: params.totalAmount,
                    paymentMethod: params.paymentMethod,
                    customerName: params.customerName,
                    customerPhone: params.customerPhone,
                    deliveryAddress: params.deliveryAddress,
                    deliveryOtp: params.deliveryOtp,
                    kitchenNotes: params.kitchenNotes,
                    items: {
                        create: params.lines.map((line) => ({
                            menuItemId: line.menuItemId,
                            itemNameSnapshot: line.itemNameSnapshot,
                            quantity: line.quantity,
                            unitPrice: line.unitPrice,
                            costSnapshot: line.costSnapshot,
                            selectedVariant: line.selectedVariant ?? undefined,
                            selectedAddons: line.selectedAddons,
                            specialNotes: line.specialNotes,
                        })),
                    },
                },
                include: {
                    items: {
                        include: {
                            menuItem: { select: { prepTimeMins: true } },
                        },
                    },
                    table: true,
                },
            });
            let updatedTable = null;
            if (params.tableId && params.orderType === client_1.OrderType.DINE_IN) {
                updatedTable = await tx.table.update({
                    where: { id: params.tableId },
                    data: { status: client_1.TableStatus.OCCUPIED },
                });
            }
            return { order, updatedTable };
        });
    }
    findOrderForTracking(id) {
        return this.prisma.order.findUnique({
            where: { id },
            include: {
                restaurant: {
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                        phone: true,
                        currencySymbol: true,
                    },
                },
                table: { select: { tableNumber: true, floorName: true } },
                items: {
                    include: {
                        menuItem: { select: { prepTimeMins: true } },
                    },
                },
            },
        });
    }
};
exports.PublicMenuRepository = PublicMenuRepository;
exports.PublicMenuRepository = PublicMenuRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PublicMenuRepository);
//# sourceMappingURL=public-menu.repository.js.map
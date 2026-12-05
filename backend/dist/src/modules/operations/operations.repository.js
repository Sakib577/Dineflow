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
exports.OperationsRepository = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../../prisma/prisma.service");
const ORDER_INCLUDE = {
    items: {
        include: {
            menuItem: { select: { prepTimeMins: true } },
        },
    },
    table: true,
    waiter: { select: { id: true, name: true } },
    rider: { select: { id: true, name: true, phone: true } },
};
let OperationsRepository = class OperationsRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    findRestaurant(restaurantId) {
        return this.prisma.restaurant.findUnique({
            where: { id: restaurantId },
            include: { plan: true },
        });
    }
    findTables(restaurantId) {
        return this.prisma.table.findMany({
            where: { restaurantId },
            orderBy: { tableNumber: 'asc' },
        });
    }
    findCategoriesWithMenu(restaurantId) {
        return this.prisma.category.findMany({
            where: { restaurantId, isActive: true },
            orderBy: { sortOrder: 'asc' },
            include: {
                menuItems: { orderBy: { name: 'asc' } },
            },
        });
    }
    findRiders(restaurantId) {
        return this.prisma.user.findMany({
            where: { restaurantId, role: client_1.Role.RIDER, isActive: true },
            select: { id: true, name: true, phone: true },
        });
    }
    findActiveOrders(restaurantId) {
        return this.prisma.order.findMany({
            where: {
                restaurantId,
                status: { notIn: [client_1.OrderStatus.COMPLETED, client_1.OrderStatus.CANCELLED] },
            },
            orderBy: { createdAt: 'asc' },
            include: ORDER_INCLUDE,
        });
    }
    async findOrderHistory(restaurantId, params) {
        const skip = (params.page - 1) * params.limit;
        const where = {
            restaurantId,
            ...(params.status ? { status: params.status } : {}),
            ...(params.date
                ? {
                    createdAt: {
                        gte: new Date(`${params.date.slice(0, 10)}T00:00:00.000Z`),
                        lte: new Date(`${params.date.slice(0, 10)}T23:59:59.999Z`),
                    },
                }
                : {}),
        };
        const [items, total] = await Promise.all([
            this.prisma.order.findMany({
                where,
                skip,
                take: params.limit,
                orderBy: { createdAt: 'desc' },
                include: ORDER_INCLUDE,
            }),
            this.prisma.order.count({ where }),
        ]);
        return { items, total };
    }
    findOrderById(restaurantId, id) {
        return this.prisma.order.findFirst({
            where: { id, restaurantId },
            include: ORDER_INCLUDE,
        });
    }
    findOpenDineInOrderByTable(restaurantId, tableId) {
        return this.prisma.order.findFirst({
            where: {
                restaurantId,
                tableId,
                orderType: client_1.OrderType.DINE_IN,
                status: { notIn: [client_1.OrderStatus.COMPLETED, client_1.OrderStatus.CANCELLED] },
            },
            include: ORDER_INCLUDE,
        });
    }
    findOrderByOfflineUuid(offlineClientUuid) {
        return this.prisma.order.findUnique({
            where: { offlineClientUuid },
            include: ORDER_INCLUDE,
        });
    }
    findTableById(restaurantId, id) {
        return this.prisma.table.findFirst({ where: { id, restaurantId } });
    }
    findMenuItemsByIds(restaurantId, ids) {
        return this.prisma.menuItem.findMany({
            where: { restaurantId, id: { in: ids } },
        });
    }
    findOrderItem(orderId, itemId) {
        return this.prisma.orderItem.findFirst({
            where: { id: itemId, orderId },
        });
    }
    findRiderById(restaurantId, riderId) {
        return this.prisma.user.findFirst({
            where: { id: riderId, restaurantId, role: client_1.Role.RIDER, isActive: true },
        });
    }
    createPosOrder(params) {
        return this.prisma.$transaction(async (tx) => {
            const order = await tx.order.create({
                data: {
                    orderNumber: params.orderNumber,
                    offlineClientUuid: params.offlineClientUuid,
                    restaurantId: params.restaurantId,
                    tableId: params.tableId,
                    waiterId: params.waiterId,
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
                    ...(params.createdAt ? { createdAt: params.createdAt } : {}),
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
                include: ORDER_INCLUDE,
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
    appendItemsToOrder(params) {
        return this.prisma.$transaction(async (tx) => {
            await tx.orderItem.createMany({
                data: params.lines.map((line) => ({
                    orderId: params.orderId,
                    menuItemId: line.menuItemId,
                    itemNameSnapshot: line.itemNameSnapshot,
                    quantity: line.quantity,
                    unitPrice: line.unitPrice,
                    costSnapshot: line.costSnapshot,
                    selectedVariant: line.selectedVariant ?? undefined,
                    selectedAddons: line.selectedAddons,
                    specialNotes: line.specialNotes,
                })),
            });
            return tx.order.update({
                where: { id: params.orderId },
                data: {
                    subtotal: params.subtotal,
                    discountAmount: params.discountAmount,
                    vatAmount: params.vatAmount,
                    totalAmount: params.totalAmount,
                    ...(params.kitchenNotes ? { kitchenNotes: params.kitchenNotes } : {}),
                    status: client_1.OrderStatus.PENDING,
                },
                include: ORDER_INCLUDE,
            });
        });
    }
    updateOrderStatus(id, status) {
        return this.prisma.order.update({
            where: { id },
            data: { status },
            include: ORDER_INCLUDE,
        });
    }
    async toggleOrderItemPrepared(orderId, itemId, isPrepared) {
        await this.prisma.orderItem.update({
            where: { id: itemId },
            data: { isPrepared },
        });
        return this.prisma.order.findUnique({
            where: { id: orderId },
            include: ORDER_INCLUDE,
        });
    }
    assignRider(orderId, riderId) {
        return this.prisma.order.update({
            where: { id: orderId },
            data: {
                riderId,
                status: client_1.OrderStatus.OUT_FOR_DELIVERY,
            },
            include: ORDER_INCLUDE,
        });
    }
    completeDeliveryWithCash(params) {
        return this.prisma.$transaction(async (tx) => {
            const order = await tx.order.update({
                where: { id: params.orderId },
                data: {
                    status: client_1.OrderStatus.COMPLETED,
                    paymentStatus: client_1.PaymentStatus.PAID,
                },
                include: ORDER_INCLUDE,
            });
            if (!params.alreadyPaid) {
                await tx.paymentTransaction.create({
                    data: {
                        restaurantId: params.restaurantId,
                        orderId: params.orderId,
                        type: client_1.TransactionType.ORDER_PAYMENT,
                        gateway: 'CASH_COD',
                        gatewayTrxId: `COD-${params.orderId}-${Date.now()}`,
                        grossAmount: params.totalAmount,
                        platformFee: 0,
                        netRestaurantAmount: params.totalAmount,
                        status: client_1.PaymentStatus.PAID,
                    },
                });
            }
            return order;
        });
    }
    settleCashOrder(params) {
        return this.prisma.$transaction(async (tx) => {
            const order = await tx.order.update({
                where: { id: params.orderId },
                data: {
                    discountAmount: params.discountAmount,
                    vatAmount: params.vatAmount,
                    totalAmount: params.totalAmount,
                    paymentMethod: client_1.PaymentMethod.CASH,
                    paymentStatus: client_1.PaymentStatus.PAID,
                    status: client_1.OrderStatus.COMPLETED,
                },
                include: ORDER_INCLUDE,
            });
            await tx.paymentTransaction.create({
                data: {
                    restaurantId: params.restaurantId,
                    orderId: params.orderId,
                    type: client_1.TransactionType.ORDER_PAYMENT,
                    gateway: 'CASH',
                    gatewayTrxId: `CASH-${params.orderId}-${Date.now()}`,
                    grossAmount: params.totalAmount,
                    platformFee: 0,
                    netRestaurantAmount: params.totalAmount,
                    status: client_1.PaymentStatus.PAID,
                    rawGatewayResponse: { amountTendered: params.amountTendered },
                },
            });
            let updatedTable = null;
            if (params.tableId) {
                updatedTable = await tx.table.update({
                    where: { id: params.tableId },
                    data: { status: client_1.TableStatus.AVAILABLE },
                });
            }
            return { order, updatedTable };
        });
    }
    updateTableStatus(tableId, status) {
        return this.prisma.table.update({
            where: { id: tableId },
            data: { status },
        });
    }
};
exports.OperationsRepository = OperationsRepository;
exports.OperationsRepository = OperationsRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], OperationsRepository);
//# sourceMappingURL=operations.repository.js.map
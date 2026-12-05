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
exports.OperationsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const order_calculator_util_1 = require("../../common/utils/order-calculator.util");
const events_gateway_1 = require("../realtime/events.gateway");
const operations_repository_1 = require("./operations.repository");
const VALID_TRANSITIONS = {
    [client_1.OrderStatus.PENDING]: [client_1.OrderStatus.COOKING, client_1.OrderStatus.CANCELLED],
    [client_1.OrderStatus.COOKING]: [client_1.OrderStatus.READY, client_1.OrderStatus.CANCELLED],
    [client_1.OrderStatus.READY]: [
        client_1.OrderStatus.SERVED,
        client_1.OrderStatus.OUT_FOR_DELIVERY,
        client_1.OrderStatus.COMPLETED,
        client_1.OrderStatus.CANCELLED,
    ],
    [client_1.OrderStatus.SERVED]: [client_1.OrderStatus.COMPLETED, client_1.OrderStatus.CANCELLED],
    [client_1.OrderStatus.OUT_FOR_DELIVERY]: [client_1.OrderStatus.COMPLETED, client_1.OrderStatus.CANCELLED],
    [client_1.OrderStatus.COMPLETED]: [],
    [client_1.OrderStatus.CANCELLED]: [],
};
let OperationsService = class OperationsService {
    opsRepo;
    eventsGateway;
    constructor(opsRepo, eventsGateway) {
        this.opsRepo = opsRepo;
        this.eventsGateway = eventsGateway;
    }
    listTables(restaurantId) {
        return this.opsRepo.findTables(restaurantId);
    }
    listMenu(restaurantId) {
        return this.opsRepo.findCategoriesWithMenu(restaurantId);
    }
    listRiders(restaurantId) {
        return this.opsRepo.findRiders(restaurantId);
    }
    getActiveOrders(restaurantId) {
        return this.opsRepo.findActiveOrders(restaurantId);
    }
    async getOrderHistory(restaurantId, query) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 20;
        const { items, total } = await this.opsRepo.findOrderHistory(restaurantId, {
            date: query.date,
            status: query.status,
            page,
            limit,
        });
        return {
            data: items,
            meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
        };
    }
    async createOrAppendPosOrder(restaurantId, user, dto) {
        const restaurant = await this.opsRepo.findRestaurant(restaurantId);
        if (!restaurant)
            throw new common_1.NotFoundException('Restaurant not found');
        const menuIds = dto.items.map((i) => i.menuItemId);
        const menuItems = await this.opsRepo.findMenuItemsByIds(restaurantId, menuIds);
        const menuMap = new Map(menuItems.map((m) => [m.id, m]));
        let existingOrder = dto.existingOrderId
            ? await this.opsRepo.findOrderById(restaurantId, dto.existingOrderId)
            : null;
        if (!existingOrder && dto.orderType === client_1.OrderType.DINE_IN && dto.tableId) {
            existingOrder = await this.opsRepo.findOpenDineInOrderByTable(restaurantId, dto.tableId);
        }
        if (existingOrder) {
            const newItemsCalc = (0, order_calculator_util_1.computeOrderFinancials)({
                items: dto.items,
                menuMap,
                orderType: existingOrder.orderType,
                vatPercentage: Number(restaurant.vatPercentage),
                defaultDeliveryFee: Number(restaurant.defaultDeliveryFee),
            });
            const combinedSubtotal = (0, order_calculator_util_1.roundCurrency)(Number(existingOrder.subtotal) + newItemsCalc.subtotal);
            const discountAmount = (0, order_calculator_util_1.roundCurrency)(Math.min(dto.discountAmount ?? Number(existingOrder.discountAmount), combinedSubtotal));
            const taxable = (0, order_calculator_util_1.roundCurrency)(combinedSubtotal - discountAmount);
            const vatAmount = (0, order_calculator_util_1.roundCurrency)(taxable * (Number(restaurant.vatPercentage) / 100));
            const totalAmount = (0, order_calculator_util_1.roundCurrency)(taxable + vatAmount + Number(existingOrder.deliveryFee));
            const updated = await this.opsRepo.appendItemsToOrder({
                orderId: existingOrder.id,
                subtotal: combinedSubtotal,
                discountAmount,
                vatAmount,
                totalAmount,
                kitchenNotes: dto.kitchenNotes,
                lines: newItemsCalc.lines,
            });
            this.eventsGateway.emitOrderUpdated(restaurantId, updated.id, updated);
            return updated;
        }
        if (dto.orderType === client_1.OrderType.DINE_IN && dto.tableId) {
            const table = await this.opsRepo.findTableById(restaurantId, dto.tableId);
            if (!table)
                throw new common_1.NotFoundException('Table not found');
        }
        const financials = (0, order_calculator_util_1.computeOrderFinancials)({
            items: dto.items,
            menuMap,
            orderType: dto.orderType,
            vatPercentage: Number(restaurant.vatPercentage),
            defaultDeliveryFee: Number(restaurant.defaultDeliveryFee),
            appliedDiscount: dto.discountAmount,
        });
        const orderNumber = `POS-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
        const deliveryOtp = dto.orderType === client_1.OrderType.DELIVERY
            ? String(Math.floor(1000 + Math.random() * 9000))
            : null;
        const { order, updatedTable } = await this.opsRepo.createPosOrder({
            orderNumber,
            restaurantId,
            tableId: dto.tableId ?? null,
            waiterId: user.role === client_1.Role.WAITER ? user.userId : null,
            orderType: dto.orderType,
            subtotal: financials.subtotal,
            discountAmount: financials.discountAmount,
            vatAmount: financials.vatAmount,
            deliveryFee: financials.deliveryFee,
            totalAmount: financials.totalAmount,
            paymentMethod: dto.paymentMethod ?? client_1.PaymentMethod.CASH,
            customerName: dto.customerName,
            customerPhone: dto.customerPhone,
            deliveryAddress: dto.deliveryAddress,
            deliveryOtp,
            kitchenNotes: dto.kitchenNotes,
            lines: financials.lines,
        });
        this.eventsGateway.emitOrderNew(restaurantId, order);
        if (updatedTable) {
            this.eventsGateway.emitTableUpdated(restaurantId, updatedTable);
        }
        return order;
    }
    async syncOfflineOrders(restaurantId, user, dto) {
        const restaurant = await this.opsRepo.findRestaurant(restaurantId);
        if (!restaurant)
            throw new common_1.NotFoundException('Restaurant not found');
        const results = [];
        for (const offlineOrder of dto.orders) {
            try {
                const existing = await this.opsRepo.findOrderByOfflineUuid(offlineOrder.offlineClientUuid);
                if (existing) {
                    results.push({
                        offlineClientUuid: offlineOrder.offlineClientUuid,
                        status: 'DUPLICATE_SKIPPED',
                        orderId: existing.id,
                    });
                    continue;
                }
                const menuIds = offlineOrder.items.map((i) => i.menuItemId);
                const menuItems = await this.opsRepo.findMenuItemsByIds(restaurantId, menuIds);
                const menuMap = new Map(menuItems.map((m) => [m.id, m]));
                const financials = (0, order_calculator_util_1.computeOrderFinancials)({
                    items: offlineOrder.items,
                    menuMap,
                    orderType: offlineOrder.orderType,
                    vatPercentage: Number(restaurant.vatPercentage),
                    defaultDeliveryFee: Number(restaurant.defaultDeliveryFee),
                    appliedDiscount: offlineOrder.discountAmount,
                });
                const orderNumber = `OFF-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
                const { order, updatedTable } = await this.opsRepo.createPosOrder({
                    orderNumber,
                    offlineClientUuid: offlineOrder.offlineClientUuid,
                    restaurantId,
                    tableId: offlineOrder.tableId ?? null,
                    waiterId: user.role === client_1.Role.WAITER ? user.userId : null,
                    orderType: offlineOrder.orderType,
                    subtotal: financials.subtotal,
                    discountAmount: financials.discountAmount,
                    vatAmount: financials.vatAmount,
                    deliveryFee: financials.deliveryFee,
                    totalAmount: financials.totalAmount,
                    paymentMethod: offlineOrder.paymentMethod ?? client_1.PaymentMethod.CASH,
                    customerName: offlineOrder.customerName,
                    customerPhone: offlineOrder.customerPhone,
                    deliveryAddress: offlineOrder.deliveryAddress,
                    deliveryOtp: null,
                    kitchenNotes: offlineOrder.kitchenNotes,
                    createdAt: offlineOrder.createdAt
                        ? new Date(offlineOrder.createdAt)
                        : undefined,
                    lines: financials.lines,
                });
                this.eventsGateway.emitOrderNew(restaurantId, order);
                if (updatedTable) {
                    this.eventsGateway.emitTableUpdated(restaurantId, updatedTable);
                }
                results.push({
                    offlineClientUuid: offlineOrder.offlineClientUuid,
                    status: 'SYNCED',
                    orderId: order.id,
                });
            }
            catch (err) {
                results.push({
                    offlineClientUuid: offlineOrder.offlineClientUuid,
                    status: 'FAILED',
                    error: err.message,
                });
            }
        }
        return results;
    }
    async updateOrderStatus(restaurantId, orderId, nextStatus) {
        const order = await this.opsRepo.findOrderById(restaurantId, orderId);
        if (!order)
            throw new common_1.NotFoundException('Order not found');
        const allowed = VALID_TRANSITIONS[order.status] ?? [];
        if (!allowed.includes(nextStatus)) {
            throw new common_1.BadRequestException(`Invalid status transition from ${order.status} to ${nextStatus}`);
        }
        let targetStatus = nextStatus;
        if (nextStatus === client_1.OrderStatus.SERVED &&
            order.paymentStatus === client_1.PaymentStatus.PAID) {
            targetStatus = client_1.OrderStatus.COMPLETED;
        }
        const updated = await this.opsRepo.updateOrderStatus(orderId, targetStatus);
        if (targetStatus === client_1.OrderStatus.COMPLETED && order.tableId) {
            const freedTable = await this.opsRepo.updateTableStatus(order.tableId, client_1.TableStatus.AVAILABLE);
            this.eventsGateway.emitTableUpdated(restaurantId, freedTable);
        }
        this.eventsGateway.emitOrderUpdated(restaurantId, updated.id, updated);
        return updated;
    }
    async toggleItemPrepared(restaurantId, orderId, itemId) {
        const order = await this.opsRepo.findOrderById(restaurantId, orderId);
        if (!order)
            throw new common_1.NotFoundException('Order not found');
        const item = await this.opsRepo.findOrderItem(orderId, itemId);
        if (!item)
            throw new common_1.NotFoundException('Order item not found');
        const updated = await this.opsRepo.toggleOrderItemPrepared(orderId, itemId, !item.isPrepared);
        this.eventsGateway.emitOrderUpdated(restaurantId, orderId, updated);
        return updated;
    }
    async assignRider(restaurantId, orderId, riderId) {
        const [order, rider] = await Promise.all([
            this.opsRepo.findOrderById(restaurantId, orderId),
            this.opsRepo.findRiderById(restaurantId, riderId),
        ]);
        if (!order)
            throw new common_1.NotFoundException('Order not found');
        if (!rider)
            throw new common_1.NotFoundException('Active rider not found');
        if (order.orderType !== client_1.OrderType.DELIVERY) {
            throw new common_1.BadRequestException('Riders can only be assigned to DELIVERY orders');
        }
        const updated = await this.opsRepo.assignRider(orderId, riderId);
        this.eventsGateway.emitOrderUpdated(restaurantId, updated.id, updated);
        return updated;
    }
    async verifyDelivery(restaurantId, orderId, otp) {
        const order = await this.opsRepo.findOrderById(restaurantId, orderId);
        if (!order)
            throw new common_1.NotFoundException('Order not found');
        if (order.orderType !== client_1.OrderType.DELIVERY) {
            throw new common_1.BadRequestException('Order is not a delivery order');
        }
        if (order.deliveryOtp !== otp) {
            throw new common_1.BadRequestException('Invalid delivery OTP');
        }
        const updated = await this.opsRepo.completeDeliveryWithCash({
            orderId,
            restaurantId,
            totalAmount: Number(order.totalAmount),
            alreadyPaid: order.paymentStatus === client_1.PaymentStatus.PAID,
        });
        this.eventsGateway.emitOrderUpdated(restaurantId, updated.id, updated);
        return updated;
    }
    async settleCash(restaurantId, orderId, dto) {
        const [restaurant, order] = await Promise.all([
            this.opsRepo.findRestaurant(restaurantId),
            this.opsRepo.findOrderById(restaurantId, orderId),
        ]);
        if (!restaurant)
            throw new common_1.NotFoundException('Restaurant not found');
        if (!order)
            throw new common_1.NotFoundException('Order not found');
        if (order.paymentStatus === client_1.PaymentStatus.PAID) {
            throw new common_1.BadRequestException('Order is already paid');
        }
        const subtotal = Number(order.subtotal);
        const discountAmount = (0, order_calculator_util_1.roundCurrency)(Math.min(dto.discountAmount ?? Number(order.discountAmount), subtotal));
        const taxable = (0, order_calculator_util_1.roundCurrency)(subtotal - discountAmount);
        const vatAmount = (0, order_calculator_util_1.roundCurrency)(taxable * (Number(restaurant.vatPercentage) / 100));
        const totalAmount = (0, order_calculator_util_1.roundCurrency)(taxable + vatAmount + Number(order.deliveryFee));
        if (dto.amountTendered < totalAmount) {
            throw new common_1.BadRequestException(`Amount tendered (${dto.amountTendered}) is less than total (${totalAmount})`);
        }
        const { order: settled, updatedTable } = await this.opsRepo.settleCashOrder({
            orderId,
            restaurantId,
            tableId: order.tableId,
            discountAmount,
            vatAmount,
            totalAmount,
            amountTendered: dto.amountTendered,
        });
        this.eventsGateway.emitOrderUpdated(restaurantId, settled.id, settled);
        if (updatedTable) {
            this.eventsGateway.emitTableUpdated(restaurantId, updatedTable);
        }
        return {
            order: settled,
            changeDue: (0, order_calculator_util_1.roundCurrency)(dto.amountTendered - totalAmount),
        };
    }
    async updateTableStatus(restaurantId, tableId, status) {
        const table = await this.opsRepo.findTableById(restaurantId, tableId);
        if (!table)
            throw new common_1.NotFoundException('Table not found');
        const updated = await this.opsRepo.updateTableStatus(tableId, status);
        this.eventsGateway.emitTableUpdated(restaurantId, updated);
        return updated;
    }
};
exports.OperationsService = OperationsService;
exports.OperationsService = OperationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [operations_repository_1.OperationsRepository,
        events_gateway_1.EventsGateway])
], OperationsService);
//# sourceMappingURL=operations.service.js.map
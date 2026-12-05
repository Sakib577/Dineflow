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
exports.PublicMenuService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const order_calculator_util_1 = require("../../common/utils/order-calculator.util");
const events_gateway_1 = require("../realtime/events.gateway");
const public_menu_repository_1 = require("./public-menu.repository");
let PublicMenuService = class PublicMenuService {
    publicRepo;
    eventsGateway;
    constructor(publicRepo, eventsGateway) {
        this.publicRepo = publicRepo;
        this.eventsGateway = eventsGateway;
    }
    listPlans() {
        return this.publicRepo.findAllPlans();
    }
    async getPublicMenu(slug, tableToken) {
        const restaurant = await this.publicRepo.findRestaurantBySlug(slug);
        if (!restaurant || !restaurant.isActive) {
            throw new common_1.NotFoundException('Restaurant not found or inactive');
        }
        const [categories, table] = await Promise.all([
            this.publicRepo.findActiveCategoriesWithItems(restaurant.id),
            tableToken
                ? this.publicRepo.findTableByQrToken(restaurant.id, tableToken)
                : Promise.resolve(null),
        ]);
        return {
            restaurant: {
                id: restaurant.id,
                name: restaurant.name,
                slug: restaurant.slug,
                description: restaurant.description,
                logoUrl: restaurant.logoUrl,
                address: restaurant.address,
                phone: restaurant.phone,
                currencySymbol: restaurant.currencySymbol,
                vatPercentage: Number(restaurant.vatPercentage),
                defaultDeliveryFee: Number(restaurant.defaultDeliveryFee),
            },
            table,
            categories,
        };
    }
    async createPublicOrder(slug, dto) {
        const restaurant = await this.publicRepo.findRestaurantBySlug(slug);
        if (!restaurant || !restaurant.isActive) {
            throw new common_1.NotFoundException('Restaurant not found or inactive');
        }
        let tableId = null;
        if (dto.orderType === client_1.OrderType.DINE_IN) {
            if (!dto.tableToken) {
                throw new common_1.BadRequestException('tableToken is required for DINE_IN orders');
            }
            const table = await this.publicRepo.findTableByQrToken(restaurant.id, dto.tableToken);
            if (!table) {
                throw new common_1.NotFoundException('Invalid table QR token');
            }
            tableId = table.id;
        }
        if (dto.orderType === client_1.OrderType.DELIVERY &&
            (!dto.customerName || !dto.customerPhone || !dto.deliveryAddress)) {
            throw new common_1.BadRequestException('Customer name, phone, and delivery address are required for delivery');
        }
        const menuIds = dto.items.map((i) => i.menuItemId);
        const menuItems = await this.publicRepo.findMenuItemsByIds(restaurant.id, menuIds);
        const menuMap = new Map(menuItems.map((m) => [m.id, m]));
        const financials = (0, order_calculator_util_1.computeOrderFinancials)({
            items: dto.items,
            menuMap,
            orderType: dto.orderType,
            vatPercentage: Number(restaurant.vatPercentage),
            defaultDeliveryFee: Number(restaurant.defaultDeliveryFee),
        });
        const orderNumber = `ORD-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
        const deliveryOtp = dto.orderType === client_1.OrderType.DELIVERY
            ? String(Math.floor(1000 + Math.random() * 9000))
            : null;
        const { order, updatedTable } = await this.publicRepo.createPublicOrder({
            orderNumber,
            restaurantId: restaurant.id,
            tableId,
            orderType: dto.orderType,
            subtotal: financials.subtotal,
            discountAmount: financials.discountAmount,
            vatAmount: financials.vatAmount,
            deliveryFee: financials.deliveryFee,
            totalAmount: financials.totalAmount,
            paymentMethod: dto.paymentMethod,
            customerName: dto.customerName,
            customerPhone: dto.customerPhone,
            deliveryAddress: dto.deliveryAddress,
            deliveryOtp,
            kitchenNotes: dto.kitchenNotes,
            lines: financials.lines,
        });
        this.eventsGateway.emitOrderNew(restaurant.id, order);
        if (updatedTable) {
            this.eventsGateway.emitTableUpdated(restaurant.id, updatedTable);
        }
        return order;
    }
    async trackOrder(orderId) {
        const order = await this.publicRepo.findOrderForTracking(orderId);
        if (!order) {
            throw new common_1.NotFoundException('Order not found');
        }
        const maxPrepMins = order.items.reduce((max, item) => Math.max(max, item.menuItem?.prepTimeMins ?? 15), 15);
        return {
            id: order.id,
            orderNumber: order.orderNumber,
            orderType: order.orderType,
            status: order.status,
            paymentMethod: order.paymentMethod,
            paymentStatus: order.paymentStatus,
            subtotal: Number(order.subtotal),
            discountAmount: Number(order.discountAmount),
            vatAmount: Number(order.vatAmount),
            deliveryFee: Number(order.deliveryFee),
            totalAmount: Number(order.totalAmount),
            deliveryOtp: order.deliveryOtp,
            estimatedPrepMins: maxPrepMins,
            createdAt: order.createdAt,
            restaurant: order.restaurant,
            table: order.table,
            items: order.items.map((item) => ({
                id: item.id,
                itemNameSnapshot: item.itemNameSnapshot,
                quantity: item.quantity,
                unitPrice: Number(item.unitPrice),
                selectedVariant: item.selectedVariant,
                selectedAddons: item.selectedAddons,
                isPrepared: item.isPrepared,
            })),
        };
    }
};
exports.PublicMenuService = PublicMenuService;
exports.PublicMenuService = PublicMenuService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [public_menu_repository_1.PublicMenuRepository,
        events_gateway_1.EventsGateway])
], PublicMenuService);
//# sourceMappingURL=public-menu.service.js.map
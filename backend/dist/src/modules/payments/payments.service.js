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
exports.PaymentsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const client_1 = require("@prisma/client");
const order_calculator_util_1 = require("../../common/utils/order-calculator.util");
const events_gateway_1 = require("../realtime/events.gateway");
const payments_dto_1 = require("./dto/payments.dto");
const payments_repository_1 = require("./payments.repository");
let PaymentsService = class PaymentsService {
    paymentsRepo;
    configService;
    eventsGateway;
    constructor(paymentsRepo, configService, eventsGateway) {
        this.paymentsRepo = paymentsRepo;
        this.configService = configService;
        this.eventsGateway = eventsGateway;
    }
    async initiateOrderPayment(dto) {
        const order = await this.paymentsRepo.findOrderWithRestaurant(dto.orderId);
        if (!order)
            throw new common_1.NotFoundException('Order not found');
        if (order.paymentStatus === client_1.PaymentStatus.PAID) {
            throw new common_1.BadRequestException('Order is already paid');
        }
        const sessionId = `${dto.gateway}-ORD-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
        const grossAmount = Number(order.totalAmount);
        const commissionBase = Number(order.subtotal) - Number(order.discountAmount);
        const commissionRate = Number(order.restaurant.plan.commissionRate);
        const platformFee = (0, order_calculator_util_1.roundCurrency)(commissionBase * (commissionRate / 100));
        const netRestaurantAmount = (0, order_calculator_util_1.roundCurrency)(grossAmount - platformFee);
        await this.paymentsRepo.createTransaction({
            restaurantId: order.restaurantId,
            orderId: order.id,
            type: client_1.TransactionType.ORDER_PAYMENT,
            gateway: dto.gateway,
            gatewayTrxId: sessionId,
            grossAmount,
            platformFee,
            netRestaurantAmount,
            rawGatewayResponse: { mode: 'sandbox', orderId: order.id },
        });
        const frontendUrl = this.configService.get('FRONTEND_URL') || 'http://localhost:3000';
        const paymentUrl = dto.gateway === payments_dto_1.PaymentGatewayType.SSLCOMMERZ
            ? `${frontendUrl}/${order.restaurant.slug}/order/${order.id}?gateway=sslcommerz&session=${sessionId}`
            : `${frontendUrl}/${order.restaurant.slug}/order/${order.id}?gateway=stripe&session=${sessionId}`;
        return { paymentUrl, sessionId };
    }
    async initiateSubscription(restaurantId, dto) {
        const [restaurant, plan] = await Promise.all([
            this.paymentsRepo.findRestaurantWithPlan(restaurantId),
            this.paymentsRepo.findPlanByTier(dto.planTier),
        ]);
        if (!restaurant)
            throw new common_1.NotFoundException('Restaurant not found');
        if (!plan)
            throw new common_1.NotFoundException('Subscription plan not found');
        const sessionId = `${dto.gateway}-SUB-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
        const grossAmount = Number(plan.monthlyPrice);
        await this.paymentsRepo.createTransaction({
            restaurantId,
            type: client_1.TransactionType.SUBSCRIPTION_PAYMENT,
            gateway: dto.gateway,
            gatewayTrxId: sessionId,
            grossAmount,
            platformFee: grossAmount,
            netRestaurantAmount: 0,
            rawGatewayResponse: {
                mode: 'sandbox',
                planId: plan.id,
                planTier: plan.tier,
            },
        });
        const frontendUrl = this.configService.get('FRONTEND_URL') || 'http://localhost:3000';
        const paymentUrl = `${frontendUrl}/dashboard/subscription?gateway=${dto.gateway.toLowerCase()}&session=${sessionId}&tier=${plan.tier}`;
        return { paymentUrl, sessionId };
    }
    async handleWebhook(gateway, payload) {
        const trxId = payload?.gatewayTrxId || payload?.tran_id || payload?.data?.object?.id;
        if (!trxId) {
            throw new common_1.BadRequestException('Missing gatewayTrxId in webhook payload');
        }
        const trx = await this.paymentsRepo.findTransactionByGatewayTrxId(trxId);
        if (!trx) {
            throw new common_1.NotFoundException(`Transaction ${trxId} not found`);
        }
        if (trx.status === client_1.PaymentStatus.PAID) {
            return { processed: true, alreadyPaid: true, transactionId: trx.id };
        }
        if (trx.type === client_1.TransactionType.ORDER_PAYMENT && trx.order) {
            const commissionBase = Number(trx.order.subtotal) - Number(trx.order.discountAmount);
            const commissionRate = Number(trx.restaurant.plan.commissionRate);
            const platformFee = (0, order_calculator_util_1.roundCurrency)(commissionBase * (commissionRate / 100));
            const netRestaurantAmount = (0, order_calculator_util_1.roundCurrency)(Number(trx.order.totalAmount) - platformFee);
            const { order } = await this.paymentsRepo.markOrderPaymentPaid({
                transactionId: trx.id,
                orderId: trx.order.id,
                platformFee,
                netRestaurantAmount,
                rawGatewayResponse: { gateway, payload },
            });
            this.eventsGateway.emitOrderUpdated(trx.restaurantId, order.id, order);
            return { processed: true, type: 'ORDER_PAYMENT', orderId: order.id };
        }
        const rawMeta = trx.rawGatewayResponse || {};
        const targetTier = payload?.planTier || rawMeta.planTier;
        const plan = targetTier
            ? await this.paymentsRepo.findPlanByTier(targetTier)
            : null;
        const currentEnd = new Date(trx.restaurant.subscriptionEndsAt);
        const baseDate = currentEnd.getTime() > Date.now() ? currentEnd : new Date();
        const newSubscriptionEndsAt = new Date(baseDate);
        newSubscriptionEndsAt.setDate(newSubscriptionEndsAt.getDate() + 30);
        const { restaurant } = await this.paymentsRepo.markSubscriptionPaymentPaid({
            transactionId: trx.id,
            restaurantId: trx.restaurantId,
            planId: plan?.id ?? rawMeta.planId,
            newSubscriptionEndsAt,
            rawGatewayResponse: { gateway, payload },
        });
        return {
            processed: true,
            type: 'SUBSCRIPTION_PAYMENT',
            restaurantId: restaurant.id,
            subscriptionEndsAt: restaurant.subscriptionEndsAt,
        };
    }
};
exports.PaymentsService = PaymentsService;
exports.PaymentsService = PaymentsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [payments_repository_1.PaymentsRepository,
        config_1.ConfigService,
        events_gateway_1.EventsGateway])
], PaymentsService);
//# sourceMappingURL=payments.service.js.map
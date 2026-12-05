import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentStatus, SubscriptionTier, TransactionType } from '@prisma/client';
import { roundCurrency } from '../../common/utils/order-calculator.util';
import { EventsGateway } from '../realtime/events.gateway';
import {
  GatewayWebhookDto,
  InitiateOrderPaymentDto,
  InitiateSubscriptionDto,
  PaymentGatewayType,
} from './dto/payments.dto';
import { PaymentsRepository } from './payments.repository';

@Injectable()
export class PaymentsService {
  constructor(
    private readonly paymentsRepo: PaymentsRepository,
    private readonly configService: ConfigService,
    private readonly eventsGateway: EventsGateway,
  ) {}

  async initiateOrderPayment(dto: InitiateOrderPaymentDto) {
    const order = await this.paymentsRepo.findOrderWithRestaurant(dto.orderId);
    if (!order) throw new NotFoundException('Order not found');
    if (order.paymentStatus === PaymentStatus.PAID) {
      throw new BadRequestException('Order is already paid');
    }

    const sessionId = `${dto.gateway}-ORD-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const grossAmount = Number(order.totalAmount);
    const commissionBase =
      Number(order.subtotal) - Number(order.discountAmount);
    const commissionRate = Number(order.restaurant.plan.commissionRate);
    const platformFee = roundCurrency(commissionBase * (commissionRate / 100));
    const netRestaurantAmount = roundCurrency(grossAmount - platformFee);

    await this.paymentsRepo.createTransaction({
      restaurantId: order.restaurantId,
      orderId: order.id,
      type: TransactionType.ORDER_PAYMENT,
      gateway: dto.gateway,
      gatewayTrxId: sessionId,
      grossAmount,
      platformFee,
      netRestaurantAmount,
      rawGatewayResponse: { mode: 'sandbox', orderId: order.id },
    });

    const frontendUrl =
      this.configService.get<string>('FRONTEND_URL') || 'http://localhost:3000';
    const paymentUrl =
      dto.gateway === PaymentGatewayType.SSLCOMMERZ
        ? `${frontendUrl}/${order.restaurant.slug}/order/${order.id}?gateway=sslcommerz&session=${sessionId}`
        : `${frontendUrl}/${order.restaurant.slug}/order/${order.id}?gateway=stripe&session=${sessionId}`;

    return { paymentUrl, sessionId };
  }

  async initiateSubscription(
    restaurantId: string,
    dto: InitiateSubscriptionDto,
  ) {
    const [restaurant, plan] = await Promise.all([
      this.paymentsRepo.findRestaurantWithPlan(restaurantId),
      this.paymentsRepo.findPlanByTier(dto.planTier),
    ]);

    if (!restaurant) throw new NotFoundException('Restaurant not found');
    if (!plan) throw new NotFoundException('Subscription plan not found');

    const sessionId = `${dto.gateway}-SUB-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const grossAmount = Number(plan.monthlyPrice);

    await this.paymentsRepo.createTransaction({
      restaurantId,
      type: TransactionType.SUBSCRIPTION_PAYMENT,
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

    const frontendUrl =
      this.configService.get<string>('FRONTEND_URL') || 'http://localhost:3000';
    const paymentUrl = `${frontendUrl}/dashboard/subscription?gateway=${dto.gateway.toLowerCase()}&session=${sessionId}&tier=${plan.tier}`;

    return { paymentUrl, sessionId };
  }

  async handleWebhook(gateway: PaymentGatewayType, payload: GatewayWebhookDto | any) {
    const trxId: string | undefined =
      payload?.gatewayTrxId || payload?.tran_id || payload?.data?.object?.id;

    if (!trxId) {
      throw new BadRequestException('Missing gatewayTrxId in webhook payload');
    }

    const trx = await this.paymentsRepo.findTransactionByGatewayTrxId(trxId);
    if (!trx) {
      throw new NotFoundException(`Transaction ${trxId} not found`);
    }

    if (trx.status === PaymentStatus.PAID) {
      return { processed: true, alreadyPaid: true, transactionId: trx.id };
    }

    if (trx.type === TransactionType.ORDER_PAYMENT && trx.order) {
      const commissionBase =
        Number(trx.order.subtotal) - Number(trx.order.discountAmount);
      const commissionRate = Number(trx.restaurant.plan.commissionRate);
      const platformFee = roundCurrency(commissionBase * (commissionRate / 100));
      const netRestaurantAmount = roundCurrency(
        Number(trx.order.totalAmount) - platformFee,
      );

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

    // Subscription renewal
    const rawMeta = (trx.rawGatewayResponse as Record<string, any>) || {};
    const targetTier: SubscriptionTier | undefined =
      payload?.planTier || rawMeta.planTier;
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
}

import { ConfigService } from '@nestjs/config';
import { EventsGateway } from '../realtime/events.gateway';
import { GatewayWebhookDto, InitiateOrderPaymentDto, InitiateSubscriptionDto, PaymentGatewayType } from './dto/payments.dto';
import { PaymentsRepository } from './payments.repository';
export declare class PaymentsService {
    private readonly paymentsRepo;
    private readonly configService;
    private readonly eventsGateway;
    constructor(paymentsRepo: PaymentsRepository, configService: ConfigService, eventsGateway: EventsGateway);
    initiateOrderPayment(dto: InitiateOrderPaymentDto): Promise<{
        paymentUrl: string;
        sessionId: string;
    }>;
    initiateSubscription(restaurantId: string, dto: InitiateSubscriptionDto): Promise<{
        paymentUrl: string;
        sessionId: string;
    }>;
    handleWebhook(gateway: PaymentGatewayType, payload: GatewayWebhookDto | any): Promise<{
        processed: boolean;
        alreadyPaid: boolean;
        transactionId: string;
        type?: undefined;
        orderId?: undefined;
        restaurantId?: undefined;
        subscriptionEndsAt?: undefined;
    } | {
        processed: boolean;
        type: string;
        orderId: string;
        alreadyPaid?: undefined;
        transactionId?: undefined;
        restaurantId?: undefined;
        subscriptionEndsAt?: undefined;
    } | {
        processed: boolean;
        type: string;
        restaurantId: string;
        subscriptionEndsAt: Date;
        alreadyPaid?: undefined;
        transactionId?: undefined;
        orderId?: undefined;
    }>;
}

import { GatewayWebhookDto, InitiateOrderPaymentDto, InitiateSubscriptionDto } from './dto/payments.dto';
import { PaymentsService } from './payments.service';
export declare class PaymentsController {
    private readonly paymentsService;
    constructor(paymentsService: PaymentsService);
    initiateOrderPayment(dto: InitiateOrderPaymentDto): Promise<{
        paymentUrl: string;
        sessionId: string;
    }>;
    initiateSubscription(restaurantId: string, dto: InitiateSubscriptionDto): Promise<{
        paymentUrl: string;
        sessionId: string;
    }>;
    sslcommerzWebhook(payload: GatewayWebhookDto): Promise<{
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
    stripeWebhook(payload: GatewayWebhookDto): Promise<{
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

import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import {
  GatewayWebhookDto,
  InitiateOrderPaymentDto,
  InitiateSubscriptionDto,
  PaymentGatewayType,
} from './dto/payments.dto';
import { PaymentsService } from './payments.service';

@ApiTags('Payments & Webhooks')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('initiate-order-payment')
  initiateOrderPayment(@Body() dto: InitiateOrderPaymentDto) {
    return this.paymentsService.initiateOrderPayment(dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
  @Roles(Role.OWNER, Role.MANAGER)
  @Post('initiate-subscription')
  initiateSubscription(
    @CurrentTenant() restaurantId: string,
    @Body() dto: InitiateSubscriptionDto,
  ) {
    return this.paymentsService.initiateSubscription(restaurantId, dto);
  }

  @Post('webhook/sslcommerz')
  sslcommerzWebhook(@Body() payload: GatewayWebhookDto) {
    return this.paymentsService.handleWebhook(
      PaymentGatewayType.SSLCOMMERZ,
      payload,
    );
  }

  @Post('webhook/stripe')
  stripeWebhook(@Body() payload: GatewayWebhookDto) {
    return this.paymentsService.handleWebhook(
      PaymentGatewayType.STRIPE,
      payload,
    );
  }
}

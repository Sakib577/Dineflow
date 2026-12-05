import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SubscriptionTier } from '@prisma/client';
import { IsEnum, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export enum PaymentGatewayType {
  SSLCOMMERZ = 'SSLCOMMERZ',
  STRIPE = 'STRIPE',
}

export class InitiateOrderPaymentDto {
  @ApiProperty()
  @IsUUID()
  orderId: string;

  @ApiProperty({ enum: PaymentGatewayType })
  @IsEnum(PaymentGatewayType)
  gateway: PaymentGatewayType;
}

export class InitiateSubscriptionDto {
  @ApiProperty({ enum: SubscriptionTier })
  @IsEnum(SubscriptionTier)
  planTier: SubscriptionTier;

  @ApiProperty({ enum: PaymentGatewayType })
  @IsEnum(PaymentGatewayType)
  gateway: PaymentGatewayType;
}

export class GatewayWebhookDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  gatewayTrxId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  planTier?: SubscriptionTier;
}

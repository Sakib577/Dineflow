import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { OrderStatus, OrderType, PaymentMethod, TableStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';

export class PosOrderItemDto {
  @ApiProperty()
  @IsUUID()
  menuItemId: string;

  @ApiProperty({ minimum: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity: number;

  @ApiPropertyOptional()
  @IsOptional()
  selectedVariant?: { name: string; priceDelta?: number } | null;

  @ApiPropertyOptional({ default: [] })
  @IsOptional()
  @IsArray()
  selectedAddons?: Array<{ name: string; price?: number }>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  specialNotes?: string;
}

export class CreatePosOrderDto {
  @ApiProperty({ enum: OrderType })
  @IsEnum(OrderType)
  orderType: OrderType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  tableId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  existingOrderId?: string;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  discountAmount?: number;

  @ApiPropertyOptional({ enum: PaymentMethod, default: PaymentMethod.CASH })
  @IsOptional()
  @IsEnum(PaymentMethod)
  paymentMethod?: PaymentMethod;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  customerName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  customerPhone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  deliveryAddress?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  kitchenNotes?: string;

  @ApiProperty({ type: [PosOrderItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => PosOrderItemDto)
  items: PosOrderItemDto[];
}

export class OfflineOrderDto extends CreatePosOrderDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  offlineClientUuid: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  createdAt?: string;
}

export class OfflineSyncDto {
  @ApiProperty({ type: [OfflineOrderDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OfflineOrderDto)
  orders: OfflineOrderDto[];
}

export class UpdateOrderStatusDto {
  @ApiProperty({ enum: OrderStatus })
  @IsEnum(OrderStatus)
  status: OrderStatus;
}

export class AssignRiderDto {
  @ApiProperty()
  @IsUUID()
  riderId: string;
}

export class VerifyDeliveryDto {
  @ApiProperty({ example: '1234' })
  @IsString()
  @IsNotEmpty()
  otp: string;
}

export class SettleCashDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  discountAmount?: number;

  @ApiProperty()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  amountTendered: number;
}

export class UpdateOperationalTableStatusDto {
  @ApiProperty({ enum: TableStatus })
  @IsEnum(TableStatus)
  status: TableStatus;
}

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SubscriptionTier } from '@prisma/client';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class RegisterRestaurantDto {
  @ApiProperty({ example: 'Bistro Saffron' })
  @IsString()
  @IsNotEmpty()
  restaurantName: string;

  @ApiProperty({ example: 'House 12, Gulshan 2, Dhaka' })
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiProperty({ example: '+8801712345678' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ example: 'Ayan Chowdhury' })
  @IsString()
  @IsNotEmpty()
  ownerName: string;

  @ApiProperty({ example: 'owner@bistrosaffron.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'StrongPass123' })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiPropertyOptional({ enum: SubscriptionTier, default: SubscriptionTier.STARTER })
  @IsOptional()
  @IsEnum(SubscriptionTier)
  planTier?: SubscriptionTier;
}

export class LoginDto {
  @ApiProperty({ example: 'owner@spicecrust.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Demo@123' })
  @IsString()
  @IsNotEmpty()
  password: string;
}

export class RefreshTokenDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  refreshToken: string;
}

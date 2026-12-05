import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { SubscriptionTier } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { AuthRepository } from './auth.repository';
import { LoginDto, RefreshTokenDto, RegisterRestaurantDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly authRepo: AuthRepository,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  private slugify(text: string): string {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  private async generateUniqueSlug(name: string): Promise<string> {
    const base = this.slugify(name) || 'restaurant';
    let slug = base;
    let counter = 1;
    while (await this.authRepo.findRestaurantBySlug(slug)) {
      slug = `${base}-${counter}`;
      counter++;
    }
    return slug;
  }

  private signTokens(user: {
    id: string;
    email: string;
    role: string;
    restaurantId: string | null;
  }) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      restaurantId: user.restaurantId,
    };

    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_SECRET'),
      expiresIn: this.configService.get<string>('JWT_EXPIRES_IN') || '1d',
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      expiresIn:
        this.configService.get<string>('JWT_REFRESH_EXPIRES_IN') || '7d',
    });

    return { accessToken, refreshToken };
  }

  private sanitizeUser(user: any) {
    const { passwordHash: _removed, restaurant: _rest, ...safeUser } = user;
    return safeUser;
  }

  async registerRestaurant(dto: RegisterRestaurantDto) {
    const existing = await this.authRepo.findUserByEmail(dto.email);
    if (existing) {
      throw new ConflictException('Email is already registered');
    }

    const tier = dto.planTier ?? SubscriptionTier.STARTER;
    const plan = await this.authRepo.findPlanByTier(tier);
    if (!plan) {
      throw new BadRequestException(`Subscription plan ${tier} not found`);
    }

    const slug = await this.generateUniqueSlug(dto.restaurantName);
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const subscriptionEndsAt = new Date();
    subscriptionEndsAt.setDate(subscriptionEndsAt.getDate() + 14);

    const { restaurant, user } = await this.authRepo.createRestaurantWithOwner({
      restaurantName: dto.restaurantName,
      slug,
      address: dto.address,
      phone: dto.phone,
      planId: plan.id,
      subscriptionEndsAt,
      ownerName: dto.ownerName,
      email: dto.email,
      passwordHash,
    });

    const tokens = this.signTokens(user);
    return {
      ...tokens,
      user: this.sanitizeUser(user),
      restaurant,
    };
  }

  async login(dto: LoginDto) {
    const user = await this.authRepo.findUserByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is deactivated');
    }

    const isValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const tokens = this.signTokens(user);
    return {
      ...tokens,
      user: this.sanitizeUser(user),
      restaurant: user.restaurant ?? null,
    };
  }

  async refresh(dto: RefreshTokenDto) {
    try {
      const payload = await this.jwtService.verifyAsync(dto.refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      });
      const user = await this.authRepo.findUserById(payload.sub);
      if (!user || !user.isActive) {
        throw new UnauthorizedException('Invalid refresh token');
      }
      const tokens = this.signTokens(user);
      return { accessToken: tokens.accessToken };
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  async getMe(userId: string) {
    const user = await this.authRepo.findUserById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return {
      user: this.sanitizeUser(user),
      restaurant: user.restaurant ?? null,
    };
  }
}

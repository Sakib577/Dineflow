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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const jwt_1 = require("@nestjs/jwt");
const client_1 = require("@prisma/client");
const bcrypt = require("bcryptjs");
const auth_repository_1 = require("./auth.repository");
let AuthService = class AuthService {
    authRepo;
    jwtService;
    configService;
    constructor(authRepo, jwtService, configService) {
        this.authRepo = authRepo;
        this.jwtService = jwtService;
        this.configService = configService;
    }
    slugify(text) {
        return text
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
    }
    async generateUniqueSlug(name) {
        const base = this.slugify(name) || 'restaurant';
        let slug = base;
        let counter = 1;
        while (await this.authRepo.findRestaurantBySlug(slug)) {
            slug = `${base}-${counter}`;
            counter++;
        }
        return slug;
    }
    signTokens(user) {
        const payload = {
            sub: user.id,
            email: user.email,
            role: user.role,
            restaurantId: user.restaurantId,
        };
        const accessToken = this.jwtService.sign(payload, {
            secret: this.configService.get('JWT_SECRET'),
            expiresIn: this.configService.get('JWT_EXPIRES_IN') || '1d',
        });
        const refreshToken = this.jwtService.sign(payload, {
            secret: this.configService.get('JWT_REFRESH_SECRET'),
            expiresIn: this.configService.get('JWT_REFRESH_EXPIRES_IN') || '7d',
        });
        return { accessToken, refreshToken };
    }
    sanitizeUser(user) {
        const { passwordHash: _removed, restaurant: _rest, ...safeUser } = user;
        return safeUser;
    }
    async registerRestaurant(dto) {
        const existing = await this.authRepo.findUserByEmail(dto.email);
        if (existing) {
            throw new common_1.ConflictException('Email is already registered');
        }
        const tier = dto.planTier ?? client_1.SubscriptionTier.STARTER;
        const plan = await this.authRepo.findPlanByTier(tier);
        if (!plan) {
            throw new common_1.BadRequestException(`Subscription plan ${tier} not found`);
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
    async login(dto) {
        const user = await this.authRepo.findUserByEmail(dto.email);
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        if (!user.isActive) {
            throw new common_1.UnauthorizedException('Account is deactivated');
        }
        const isValid = await bcrypt.compare(dto.password, user.passwordHash);
        if (!isValid) {
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        const tokens = this.signTokens(user);
        return {
            ...tokens,
            user: this.sanitizeUser(user),
            restaurant: user.restaurant ?? null,
        };
    }
    async refresh(dto) {
        try {
            const payload = await this.jwtService.verifyAsync(dto.refreshToken, {
                secret: this.configService.get('JWT_REFRESH_SECRET'),
            });
            const user = await this.authRepo.findUserById(payload.sub);
            if (!user || !user.isActive) {
                throw new common_1.UnauthorizedException('Invalid refresh token');
            }
            const tokens = this.signTokens(user);
            return { accessToken: tokens.accessToken };
        }
        catch {
            throw new common_1.UnauthorizedException('Invalid or expired refresh token');
        }
    }
    async getMe(userId) {
        const user = await this.authRepo.findUserById(userId);
        if (!user) {
            throw new common_1.UnauthorizedException('User not found');
        }
        return {
            user: this.sanitizeUser(user),
            restaurant: user.restaurant ?? null,
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [auth_repository_1.AuthRepository,
        jwt_1.JwtService,
        config_1.ConfigService])
], AuthService);
//# sourceMappingURL=auth.service.js.map
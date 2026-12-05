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
exports.GatewayWebhookDto = exports.InitiateSubscriptionDto = exports.InitiateOrderPaymentDto = exports.PaymentGatewayType = void 0;
const swagger_1 = require("@nestjs/swagger");
const client_1 = require("@prisma/client");
const class_validator_1 = require("class-validator");
var PaymentGatewayType;
(function (PaymentGatewayType) {
    PaymentGatewayType["SSLCOMMERZ"] = "SSLCOMMERZ";
    PaymentGatewayType["STRIPE"] = "STRIPE";
})(PaymentGatewayType || (exports.PaymentGatewayType = PaymentGatewayType = {}));
class InitiateOrderPaymentDto {
    orderId;
    gateway;
}
exports.InitiateOrderPaymentDto = InitiateOrderPaymentDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], InitiateOrderPaymentDto.prototype, "orderId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: PaymentGatewayType }),
    (0, class_validator_1.IsEnum)(PaymentGatewayType),
    __metadata("design:type", String)
], InitiateOrderPaymentDto.prototype, "gateway", void 0);
class InitiateSubscriptionDto {
    planTier;
    gateway;
}
exports.InitiateSubscriptionDto = InitiateSubscriptionDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: client_1.SubscriptionTier }),
    (0, class_validator_1.IsEnum)(client_1.SubscriptionTier),
    __metadata("design:type", String)
], InitiateSubscriptionDto.prototype, "planTier", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: PaymentGatewayType }),
    (0, class_validator_1.IsEnum)(PaymentGatewayType),
    __metadata("design:type", String)
], InitiateSubscriptionDto.prototype, "gateway", void 0);
class GatewayWebhookDto {
    gatewayTrxId;
    status;
    planTier;
}
exports.GatewayWebhookDto = GatewayWebhookDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], GatewayWebhookDto.prototype, "gatewayTrxId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GatewayWebhookDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GatewayWebhookDto.prototype, "planTier", void 0);
//# sourceMappingURL=payments.dto.js.map
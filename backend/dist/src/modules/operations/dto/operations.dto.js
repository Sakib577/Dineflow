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
exports.UpdateOperationalTableStatusDto = exports.SettleCashDto = exports.VerifyDeliveryDto = exports.AssignRiderDto = exports.UpdateOrderStatusDto = exports.OfflineSyncDto = exports.OfflineOrderDto = exports.CreatePosOrderDto = exports.PosOrderItemDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const client_1 = require("@prisma/client");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
class PosOrderItemDto {
    menuItemId;
    quantity;
    selectedVariant;
    selectedAddons;
    specialNotes;
}
exports.PosOrderItemDto = PosOrderItemDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], PosOrderItemDto.prototype, "menuItemId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ minimum: 1 }),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], PosOrderItemDto.prototype, "quantity", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Object)
], PosOrderItemDto.prototype, "selectedVariant", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ default: [] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    __metadata("design:type", Array)
], PosOrderItemDto.prototype, "selectedAddons", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PosOrderItemDto.prototype, "specialNotes", void 0);
class CreatePosOrderDto {
    orderType;
    tableId;
    existingOrderId;
    discountAmount;
    paymentMethod;
    customerName;
    customerPhone;
    deliveryAddress;
    kitchenNotes;
    items;
}
exports.CreatePosOrderDto = CreatePosOrderDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: client_1.OrderType }),
    (0, class_validator_1.IsEnum)(client_1.OrderType),
    __metadata("design:type", String)
], CreatePosOrderDto.prototype, "orderType", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CreatePosOrderDto.prototype, "tableId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CreatePosOrderDto.prototype, "existingOrderId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ default: 0 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreatePosOrderDto.prototype, "discountAmount", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: client_1.PaymentMethod, default: client_1.PaymentMethod.CASH }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(client_1.PaymentMethod),
    __metadata("design:type", String)
], CreatePosOrderDto.prototype, "paymentMethod", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePosOrderDto.prototype, "customerName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePosOrderDto.prototype, "customerPhone", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePosOrderDto.prototype, "deliveryAddress", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePosOrderDto.prototype, "kitchenNotes", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [PosOrderItemDto] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMinSize)(1),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => PosOrderItemDto),
    __metadata("design:type", Array)
], CreatePosOrderDto.prototype, "items", void 0);
class OfflineOrderDto extends CreatePosOrderDto {
    offlineClientUuid;
    createdAt;
}
exports.OfflineOrderDto = OfflineOrderDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], OfflineOrderDto.prototype, "offlineClientUuid", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], OfflineOrderDto.prototype, "createdAt", void 0);
class OfflineSyncDto {
    orders;
}
exports.OfflineSyncDto = OfflineSyncDto;
__decorate([
    (0, swagger_1.ApiProperty)({ type: [OfflineOrderDto] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => OfflineOrderDto),
    __metadata("design:type", Array)
], OfflineSyncDto.prototype, "orders", void 0);
class UpdateOrderStatusDto {
    status;
}
exports.UpdateOrderStatusDto = UpdateOrderStatusDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: client_1.OrderStatus }),
    (0, class_validator_1.IsEnum)(client_1.OrderStatus),
    __metadata("design:type", String)
], UpdateOrderStatusDto.prototype, "status", void 0);
class AssignRiderDto {
    riderId;
}
exports.AssignRiderDto = AssignRiderDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], AssignRiderDto.prototype, "riderId", void 0);
class VerifyDeliveryDto {
    otp;
}
exports.VerifyDeliveryDto = VerifyDeliveryDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '1234' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], VerifyDeliveryDto.prototype, "otp", void 0);
class SettleCashDto {
    discountAmount;
    amountTendered;
}
exports.SettleCashDto = SettleCashDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], SettleCashDto.prototype, "discountAmount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], SettleCashDto.prototype, "amountTendered", void 0);
class UpdateOperationalTableStatusDto {
    status;
}
exports.UpdateOperationalTableStatusDto = UpdateOperationalTableStatusDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: client_1.TableStatus }),
    (0, class_validator_1.IsEnum)(client_1.TableStatus),
    __metadata("design:type", String)
], UpdateOperationalTableStatusDto.prototype, "status", void 0);
//# sourceMappingURL=operations.dto.js.map
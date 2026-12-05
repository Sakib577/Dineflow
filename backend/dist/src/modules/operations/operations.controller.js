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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OperationsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const client_1 = require("@prisma/client");
const current_tenant_decorator_1 = require("../../common/decorators/current-tenant.decorator");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const subscription_guard_1 = require("../../common/guards/subscription.guard");
const tenant_guard_1 = require("../../common/guards/tenant.guard");
const operations_dto_1 = require("./dto/operations.dto");
const operations_service_1 = require("./operations.service");
let OperationsController = class OperationsController {
    opsService;
    constructor(opsService) {
        this.opsService = opsService;
    }
    listTables(restaurantId) {
        return this.opsService.listTables(restaurantId);
    }
    listMenu(restaurantId) {
        return this.opsService.listMenu(restaurantId);
    }
    listRiders(restaurantId) {
        return this.opsService.listRiders(restaurantId);
    }
    getActiveOrders(restaurantId) {
        return this.opsService.getActiveOrders(restaurantId);
    }
    getOrderHistory(restaurantId, date, status, page, limit) {
        return this.opsService.getOrderHistory(restaurantId, {
            date,
            status,
            page: page ? Number(page) : 1,
            limit: limit ? Number(limit) : 20,
        });
    }
    createPosOrder(restaurantId, user, dto) {
        return this.opsService.createOrAppendPosOrder(restaurantId, user, dto);
    }
    syncOfflineOrders(restaurantId, user, dto) {
        return this.opsService.syncOfflineOrders(restaurantId, user, dto);
    }
    updateOrderStatus(restaurantId, id, dto) {
        return this.opsService.updateOrderStatus(restaurantId, id, dto.status);
    }
    toggleItemPrepared(restaurantId, id, itemId) {
        return this.opsService.toggleItemPrepared(restaurantId, id, itemId);
    }
    assignRider(restaurantId, id, dto) {
        return this.opsService.assignRider(restaurantId, id, dto.riderId);
    }
    verifyDelivery(restaurantId, id, dto) {
        return this.opsService.verifyDelivery(restaurantId, id, dto.otp);
    }
    settleCash(restaurantId, id, dto) {
        return this.opsService.settleCash(restaurantId, id, dto);
    }
    updateTableStatus(restaurantId, id, dto) {
        return this.opsService.updateTableStatus(restaurantId, id, dto.status);
    }
};
exports.OperationsController = OperationsController;
__decorate([
    (0, common_1.Get)('tables'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], OperationsController.prototype, "listTables", null);
__decorate([
    (0, common_1.Get)('menu'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], OperationsController.prototype, "listMenu", null);
__decorate([
    (0, common_1.Get)('riders'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], OperationsController.prototype, "listRiders", null);
__decorate([
    (0, common_1.Get)('orders/active'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], OperationsController.prototype, "getActiveOrders", null);
__decorate([
    (0, common_1.Get)('orders/history'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Query)('date')),
    __param(2, (0, common_1.Query)('status')),
    __param(3, (0, common_1.Query)('page')),
    __param(4, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String]),
    __metadata("design:returntype", void 0)
], OperationsController.prototype, "getOrderHistory", null);
__decorate([
    (0, common_1.Post)('orders/pos'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, operations_dto_1.CreatePosOrderDto]),
    __metadata("design:returntype", void 0)
], OperationsController.prototype, "createPosOrder", null);
__decorate([
    (0, common_1.Post)('orders/offline-sync'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, operations_dto_1.OfflineSyncDto]),
    __metadata("design:returntype", void 0)
], OperationsController.prototype, "syncOfflineOrders", null);
__decorate([
    (0, common_1.Patch)('orders/:id/status'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, operations_dto_1.UpdateOrderStatusDto]),
    __metadata("design:returntype", void 0)
], OperationsController.prototype, "updateOrderStatus", null);
__decorate([
    (0, common_1.Patch)('orders/:id/items/:itemId/toggle-prepared'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Param)('itemId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], OperationsController.prototype, "toggleItemPrepared", null);
__decorate([
    (0, common_1.Patch)('orders/:id/assign-rider'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, operations_dto_1.AssignRiderDto]),
    __metadata("design:returntype", void 0)
], OperationsController.prototype, "assignRider", null);
__decorate([
    (0, common_1.Post)('orders/:id/verify-delivery'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, operations_dto_1.VerifyDeliveryDto]),
    __metadata("design:returntype", void 0)
], OperationsController.prototype, "verifyDelivery", null);
__decorate([
    (0, common_1.Post)('orders/:id/settle-cash'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, operations_dto_1.SettleCashDto]),
    __metadata("design:returntype", void 0)
], OperationsController.prototype, "settleCash", null);
__decorate([
    (0, common_1.Patch)('tables/:id/status'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, operations_dto_1.UpdateOperationalTableStatusDto]),
    __metadata("design:returntype", void 0)
], OperationsController.prototype, "updateTableStatus", null);
exports.OperationsController = OperationsController = __decorate([
    (0, swagger_1.ApiTags)('Operations (POS / KDS / Waiter / Rider)'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, tenant_guard_1.TenantGuard, roles_guard_1.RolesGuard, subscription_guard_1.SubscriptionGuard),
    (0, roles_decorator_1.Roles)(client_1.Role.OWNER, client_1.Role.MANAGER, client_1.Role.CASHIER, client_1.Role.CHEF, client_1.Role.WAITER, client_1.Role.RIDER),
    (0, common_1.Controller)('operations'),
    __metadata("design:paramtypes", [operations_service_1.OperationsService])
], OperationsController);
//# sourceMappingURL=operations.controller.js.map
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
exports.TenantController = void 0;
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
const tenant_dto_1 = require("./dto/tenant.dto");
const tenant_service_1 = require("./tenant.service");
let TenantController = class TenantController {
    tenantService;
    constructor(tenantService) {
        this.tenantService = tenantService;
    }
    getAnalytics(restaurantId, range = '7d') {
        return this.tenantService.getAnalytics(restaurantId, range);
    }
    listStaff(restaurantId) {
        return this.tenantService.listStaff(restaurantId);
    }
    createStaff(restaurantId, dto) {
        return this.tenantService.createStaff(restaurantId, dto);
    }
    updateStaff(restaurantId, id, dto) {
        return this.tenantService.updateStaff(restaurantId, id, dto);
    }
    deleteStaff(restaurantId, id) {
        return this.tenantService.deleteStaff(restaurantId, id);
    }
    listTables(restaurantId) {
        return this.tenantService.listTables(restaurantId);
    }
    createTable(restaurantId, dto) {
        return this.tenantService.createTable(restaurantId, dto);
    }
    updateTable(restaurantId, id, dto) {
        return this.tenantService.updateTable(restaurantId, id, dto);
    }
    deleteTable(restaurantId, id) {
        return this.tenantService.deleteTable(restaurantId, id);
    }
    listCategories(restaurantId) {
        return this.tenantService.listCategories(restaurantId);
    }
    createCategory(restaurantId, dto) {
        return this.tenantService.createCategory(restaurantId, dto);
    }
    updateCategory(restaurantId, id, dto) {
        return this.tenantService.updateCategory(restaurantId, id, dto);
    }
    deleteCategory(restaurantId, id) {
        return this.tenantService.deleteCategory(restaurantId, id);
    }
    listMenuItems(restaurantId) {
        return this.tenantService.listMenuItems(restaurantId);
    }
    createMenuItem(restaurantId, dto) {
        return this.tenantService.createMenuItem(restaurantId, dto);
    }
    updateMenuItem(restaurantId, id, dto) {
        return this.tenantService.updateMenuItem(restaurantId, id, dto);
    }
    toggleAvailability(restaurantId, id) {
        return this.tenantService.toggleMenuItemAvailability(restaurantId, id);
    }
    deleteMenuItem(restaurantId, id) {
        return this.tenantService.deleteMenuItem(restaurantId, id);
    }
    listExpenses(restaurantId) {
        return this.tenantService.listExpenses(restaurantId);
    }
    createExpense(restaurantId, dto) {
        return this.tenantService.createExpense(restaurantId, dto);
    }
    deleteExpense(restaurantId, id) {
        return this.tenantService.deleteExpense(restaurantId, id);
    }
    createDailyClosing(restaurantId, userId, dto) {
        return this.tenantService.createDailyClosing(restaurantId, userId, dto.reportDate);
    }
    listDailyClosing(restaurantId) {
        return this.tenantService.listDailyClosingReports(restaurantId);
    }
};
exports.TenantController = TenantController;
__decorate([
    (0, common_1.Get)('analytics'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Query)('range')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "getAnalytics", null);
__decorate([
    (0, common_1.Get)('staff'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "listStaff", null);
__decorate([
    (0, common_1.Post)('staff'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, tenant_dto_1.CreateStaffDto]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "createStaff", null);
__decorate([
    (0, common_1.Patch)('staff/:id'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, tenant_dto_1.UpdateStaffDto]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "updateStaff", null);
__decorate([
    (0, common_1.Delete)('staff/:id'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "deleteStaff", null);
__decorate([
    (0, common_1.Get)('tables'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "listTables", null);
__decorate([
    (0, common_1.Post)('tables'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, tenant_dto_1.CreateTableDto]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "createTable", null);
__decorate([
    (0, common_1.Patch)('tables/:id'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, tenant_dto_1.UpdateTableDto]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "updateTable", null);
__decorate([
    (0, common_1.Delete)('tables/:id'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "deleteTable", null);
__decorate([
    (0, common_1.Get)('categories'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "listCategories", null);
__decorate([
    (0, common_1.Post)('categories'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, tenant_dto_1.CreateCategoryDto]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "createCategory", null);
__decorate([
    (0, common_1.Patch)('categories/:id'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, tenant_dto_1.UpdateCategoryDto]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "updateCategory", null);
__decorate([
    (0, common_1.Delete)('categories/:id'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "deleteCategory", null);
__decorate([
    (0, common_1.Get)('menu-items'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "listMenuItems", null);
__decorate([
    (0, common_1.Post)('menu-items'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, tenant_dto_1.CreateMenuItemDto]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "createMenuItem", null);
__decorate([
    (0, common_1.Patch)('menu-items/:id'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, tenant_dto_1.UpdateMenuItemDto]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "updateMenuItem", null);
__decorate([
    (0, common_1.Patch)('menu-items/:id/toggle-availability'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "toggleAvailability", null);
__decorate([
    (0, common_1.Delete)('menu-items/:id'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "deleteMenuItem", null);
__decorate([
    (0, common_1.Get)('expenses'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "listExpenses", null);
__decorate([
    (0, common_1.Post)('expenses'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, tenant_dto_1.CreateExpenseDto]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "createExpense", null);
__decorate([
    (0, common_1.Delete)('expenses/:id'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "deleteExpense", null);
__decorate([
    (0, common_1.Post)('daily-closing'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)('userId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, tenant_dto_1.DailyClosingDto]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "createDailyClosing", null);
__decorate([
    (0, common_1.Get)('daily-closing'),
    __param(0, (0, current_tenant_decorator_1.CurrentTenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], TenantController.prototype, "listDailyClosing", null);
exports.TenantController = TenantController = __decorate([
    (0, swagger_1.ApiTags)('Tenant Management'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, tenant_guard_1.TenantGuard, roles_guard_1.RolesGuard, subscription_guard_1.SubscriptionGuard),
    (0, roles_decorator_1.Roles)(client_1.Role.OWNER, client_1.Role.MANAGER),
    (0, common_1.Controller)('tenant'),
    __metadata("design:paramtypes", [tenant_service_1.TenantService])
], TenantController);
//# sourceMappingURL=tenant.controller.js.map
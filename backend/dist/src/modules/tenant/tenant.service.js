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
exports.TenantService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const bcrypt = require("bcryptjs");
const events_gateway_1 = require("../realtime/events.gateway");
const tenant_repository_1 = require("./tenant.repository");
let TenantService = class TenantService {
    tenantRepo;
    eventsGateway;
    constructor(tenantRepo, eventsGateway) {
        this.tenantRepo = tenantRepo;
        this.eventsGateway = eventsGateway;
    }
    async getAnalytics(restaurantId, range) {
        const days = range === '30d' ? 30 : 7;
        const raw = await this.tenantRepo.getAnalyticsData(restaurantId, days);
        let todaySales = 0;
        let todayCogs = 0;
        let todayVat = 0;
        for (const order of raw.todayOrders) {
            todaySales += Number(order.totalAmount);
            todayVat += Number(order.vatAmount);
            for (const item of order.items) {
                todayCogs += Number(item.costSnapshot) * item.quantity;
            }
        }
        const salesDayMap = new Map();
        const orderTypeMap = new Map();
        for (const order of raw.rangeOrders) {
            const dateKey = order.createdAt.toISOString().slice(0, 10);
            const entry = salesDayMap.get(dateKey) ?? {
                date: dateKey,
                sales: 0,
                expenses: 0,
                orders: 0,
            };
            entry.sales += Number(order.totalAmount);
            entry.orders += 1;
            salesDayMap.set(dateKey, entry);
            orderTypeMap.set(order.orderType, (orderTypeMap.get(order.orderType) ?? 0) + 1);
        }
        for (const exp of raw.rangeExpenses) {
            const dateKey = exp.expenseDate.toISOString().slice(0, 10);
            const entry = salesDayMap.get(dateKey) ?? {
                date: dateKey,
                sales: 0,
                expenses: 0,
                orders: 0,
            };
            entry.expenses += Number(exp.amount);
            salesDayMap.set(dateKey, entry);
        }
        const salesByDay = Array.from(salesDayMap.values()).sort((a, b) => a.date.localeCompare(b.date));
        const topSellingItems = raw.topItemsRaw.map((item) => ({
            menuItemId: item.menuItemId,
            name: item.itemNameSnapshot,
            quantitySold: item._sum.quantity ?? 0,
        }));
        const orderTypeBreakdown = Array.from(orderTypeMap.entries()).map(([type, count]) => ({ type, count }));
        return {
            todaySales: Math.round(todaySales * 100) / 100,
            todayOrders: raw.todayOrders.length,
            activeTables: raw.activeTables,
            estimatedProfit: Math.round((todaySales - todayVat - todayCogs) * 100) / 100,
            salesByDay,
            topSellingItems,
            orderTypeBreakdown,
        };
    }
    listStaff(restaurantId) {
        return this.tenantRepo.findStaff(restaurantId);
    }
    async createStaff(restaurantId, dto) {
        if (dto.role === client_1.Role.SUPER_ADMIN || dto.role === client_1.Role.OWNER) {
            throw new common_1.BadRequestException('Cannot assign SUPER_ADMIN or OWNER role via staff creation');
        }
        const [restaurant, currentCount, existingEmail] = await Promise.all([
            this.tenantRepo.findRestaurantWithPlan(restaurantId),
            this.tenantRepo.countStaff(restaurantId),
            this.tenantRepo.findUserByEmail(dto.email),
        ]);
        if (!restaurant)
            throw new common_1.NotFoundException('Restaurant not found');
        if (existingEmail)
            throw new common_1.ConflictException('Email already in use');
        if (currentCount >= restaurant.plan.maxStaff) {
            throw new common_1.ForbiddenException(`Staff limit (${restaurant.plan.maxStaff}) reached for ${restaurant.plan.name} plan`);
        }
        const passwordHash = await bcrypt.hash(dto.password, 10);
        return this.tenantRepo.createStaff({
            restaurantId,
            name: dto.name,
            email: dto.email,
            phone: dto.phone,
            passwordHash,
            role: dto.role,
        });
    }
    async updateStaff(restaurantId, id, dto) {
        const existing = await this.tenantRepo.findStaffById(restaurantId, id);
        if (!existing)
            throw new common_1.NotFoundException('Staff member not found');
        if (dto.role === client_1.Role.SUPER_ADMIN) {
            throw new common_1.BadRequestException('Invalid role assignment');
        }
        return this.tenantRepo.updateStaff(id, dto);
    }
    async deleteStaff(restaurantId, id) {
        const existing = await this.tenantRepo.findStaffById(restaurantId, id);
        if (!existing)
            throw new common_1.NotFoundException('Staff member not found');
        if (existing.role === client_1.Role.OWNER) {
            throw new common_1.BadRequestException('Cannot delete restaurant owner');
        }
        await this.tenantRepo.deleteStaff(id);
        return { deleted: true };
    }
    listTables(restaurantId) {
        return this.tenantRepo.findTables(restaurantId);
    }
    async createTable(restaurantId, dto) {
        const [restaurant, currentCount, duplicate] = await Promise.all([
            this.tenantRepo.findRestaurantWithPlan(restaurantId),
            this.tenantRepo.countTables(restaurantId),
            this.tenantRepo.findTableByNumber(restaurantId, dto.tableNumber),
        ]);
        if (!restaurant)
            throw new common_1.NotFoundException('Restaurant not found');
        if (duplicate)
            throw new common_1.ConflictException(`Table ${dto.tableNumber} already exists`);
        if (currentCount >= restaurant.plan.maxTables) {
            throw new common_1.ForbiddenException(`Table limit (${restaurant.plan.maxTables}) reached for ${restaurant.plan.name} plan`);
        }
        return this.tenantRepo.createTable(restaurantId, dto);
    }
    async updateTable(restaurantId, id, dto) {
        const existing = await this.tenantRepo.findTableById(restaurantId, id);
        if (!existing)
            throw new common_1.NotFoundException('Table not found');
        const updated = await this.tenantRepo.updateTable(id, dto);
        this.eventsGateway.emitTableUpdated(restaurantId, updated);
        return updated;
    }
    async deleteTable(restaurantId, id) {
        const existing = await this.tenantRepo.findTableById(restaurantId, id);
        if (!existing)
            throw new common_1.NotFoundException('Table not found');
        await this.tenantRepo.deleteTable(id);
        return { deleted: true };
    }
    listCategories(restaurantId) {
        return this.tenantRepo.findCategories(restaurantId);
    }
    createCategory(restaurantId, dto) {
        return this.tenantRepo.createCategory(restaurantId, dto);
    }
    async updateCategory(restaurantId, id, dto) {
        const existing = await this.tenantRepo.findCategoryById(restaurantId, id);
        if (!existing)
            throw new common_1.NotFoundException('Category not found');
        return this.tenantRepo.updateCategory(id, dto);
    }
    async deleteCategory(restaurantId, id) {
        const existing = await this.tenantRepo.findCategoryById(restaurantId, id);
        if (!existing)
            throw new common_1.NotFoundException('Category not found');
        await this.tenantRepo.deleteCategory(id);
        return { deleted: true };
    }
    listMenuItems(restaurantId) {
        return this.tenantRepo.findMenuItems(restaurantId);
    }
    async createMenuItem(restaurantId, dto) {
        const category = await this.tenantRepo.findCategoryById(restaurantId, dto.categoryId);
        if (!category)
            throw new common_1.NotFoundException('Category not found');
        return this.tenantRepo.createMenuItem(restaurantId, dto);
    }
    async updateMenuItem(restaurantId, id, dto) {
        const existing = await this.tenantRepo.findMenuItemById(restaurantId, id);
        if (!existing)
            throw new common_1.NotFoundException('Menu item not found');
        return this.tenantRepo.updateMenuItem(id, dto);
    }
    async toggleMenuItemAvailability(restaurantId, id) {
        const existing = await this.tenantRepo.findMenuItemById(restaurantId, id);
        if (!existing)
            throw new common_1.NotFoundException('Menu item not found');
        const updated = await this.tenantRepo.updateMenuItem(id, {
            isAvailable: !existing.isAvailable,
        });
        this.eventsGateway.emitMenuAvailabilityChanged(restaurantId, updated);
        return updated;
    }
    async deleteMenuItem(restaurantId, id) {
        const existing = await this.tenantRepo.findMenuItemById(restaurantId, id);
        if (!existing)
            throw new common_1.NotFoundException('Menu item not found');
        await this.tenantRepo.deleteMenuItem(id);
        return { deleted: true };
    }
    listExpenses(restaurantId) {
        return this.tenantRepo.findExpenses(restaurantId);
    }
    createExpense(restaurantId, dto) {
        return this.tenantRepo.createExpense(restaurantId, dto);
    }
    async deleteExpense(restaurantId, id) {
        const existing = await this.tenantRepo.findExpenseById(restaurantId, id);
        if (!existing)
            throw new common_1.NotFoundException('Expense not found');
        await this.tenantRepo.deleteExpense(id);
        return { deleted: true };
    }
    async createDailyClosing(restaurantId, closedById, reportDateStr) {
        const dateOnly = reportDateStr.slice(0, 10);
        const dayStart = new Date(`${dateOnly}T00:00:00.000Z`);
        const dayEnd = new Date(`${dateOnly}T23:59:59.999Z`);
        const { orders, expenses } = await this.tenantRepo.getDailyClosingSourceData(restaurantId, dayStart, dayEnd);
        let totalOrders = 0;
        let cancelledOrders = 0;
        let cashSales = 0;
        let onlineSales = 0;
        let totalVat = 0;
        let totalDiscounts = 0;
        let estimatedCogs = 0;
        for (const order of orders) {
            if (order.status === client_1.OrderStatus.CANCELLED) {
                cancelledOrders += 1;
                continue;
            }
            if (order.status === client_1.OrderStatus.COMPLETED) {
                totalOrders += 1;
                const amount = Number(order.totalAmount);
                if (order.paymentMethod === client_1.PaymentMethod.ONLINE) {
                    onlineSales += amount;
                }
                else {
                    cashSales += amount;
                }
                totalVat += Number(order.vatAmount);
                totalDiscounts += Number(order.discountAmount);
                for (const item of order.items) {
                    estimatedCogs += Number(item.costSnapshot) * item.quantity;
                }
            }
        }
        const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
        const grossSales = cashSales + onlineSales;
        const netProfit = grossSales - totalVat - estimatedCogs - totalExpenses;
        const round2 = (n) => Math.round(n * 100) / 100;
        return this.tenantRepo.upsertDailyClosingReport({
            restaurantId,
            reportDate: dayStart,
            totalOrders,
            cancelledOrders,
            cashSales: round2(cashSales),
            onlineSales: round2(onlineSales),
            totalVat: round2(totalVat),
            totalDiscounts: round2(totalDiscounts),
            totalExpenses: round2(totalExpenses),
            estimatedCogs: round2(estimatedCogs),
            netProfit: round2(netProfit),
            closedById,
        });
    }
    listDailyClosingReports(restaurantId) {
        return this.tenantRepo.findDailyClosingReports(restaurantId);
    }
};
exports.TenantService = TenantService;
exports.TenantService = TenantService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [tenant_repository_1.TenantRepository,
        events_gateway_1.EventsGateway])
], TenantService);
//# sourceMappingURL=tenant.service.js.map
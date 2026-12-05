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
exports.TenantRepository = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../../prisma/prisma.service");
let TenantRepository = class TenantRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    findRestaurantWithPlan(restaurantId) {
        return this.prisma.restaurant.findUnique({
            where: { id: restaurantId },
            include: { plan: true },
        });
    }
    async getAnalyticsData(restaurantId, days) {
        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const rangeStart = new Date(startOfToday);
        rangeStart.setDate(rangeStart.getDate() - (days - 1));
        const [todayOrders, activeTables, rangeOrders, rangeExpenses, topItemsRaw,] = await Promise.all([
            this.prisma.order.findMany({
                where: {
                    restaurantId,
                    createdAt: { gte: startOfToday },
                    status: { not: client_1.OrderStatus.CANCELLED },
                },
                include: { items: true },
            }),
            this.prisma.table.count({
                where: { restaurantId, status: client_1.TableStatus.OCCUPIED },
            }),
            this.prisma.order.findMany({
                where: {
                    restaurantId,
                    createdAt: { gte: rangeStart },
                    status: { not: client_1.OrderStatus.CANCELLED },
                },
                select: {
                    totalAmount: true,
                    vatAmount: true,
                    orderType: true,
                    createdAt: true,
                    items: { select: { costSnapshot: true, quantity: true } },
                },
            }),
            this.prisma.expense.findMany({
                where: {
                    restaurantId,
                    expenseDate: { gte: rangeStart },
                },
                select: { amount: true, expenseDate: true },
            }),
            this.prisma.orderItem.groupBy({
                by: ['menuItemId', 'itemNameSnapshot'],
                where: {
                    order: {
                        restaurantId,
                        createdAt: { gte: rangeStart },
                        status: { not: client_1.OrderStatus.CANCELLED },
                    },
                },
                _sum: { quantity: true },
                orderBy: { _sum: { quantity: 'desc' } },
                take: 5,
            }),
        ]);
        return {
            todayOrders,
            activeTables,
            rangeOrders,
            rangeExpenses,
            topItemsRaw,
        };
    }
    countStaff(restaurantId) {
        return this.prisma.user.count({ where: { restaurantId } });
    }
    findStaff(restaurantId) {
        return this.prisma.user.findMany({
            where: { restaurantId },
            orderBy: { createdAt: 'desc' },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                role: true,
                isActive: true,
                createdAt: true,
            },
        });
    }
    findUserByEmail(email) {
        return this.prisma.user.findUnique({
            where: { email: email.toLowerCase() },
        });
    }
    findStaffById(restaurantId, id) {
        return this.prisma.user.findFirst({ where: { id, restaurantId } });
    }
    createStaff(data) {
        return this.prisma.user.create({
            data: {
                ...data,
                email: data.email.toLowerCase(),
            },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                role: true,
                isActive: true,
                createdAt: true,
            },
        });
    }
    updateStaff(id, dto) {
        return this.prisma.user.update({
            where: { id },
            data: dto,
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                role: true,
                isActive: true,
                createdAt: true,
            },
        });
    }
    deleteStaff(id) {
        return this.prisma.user.delete({ where: { id } });
    }
    countTables(restaurantId) {
        return this.prisma.table.count({ where: { restaurantId } });
    }
    findTables(restaurantId) {
        return this.prisma.table.findMany({
            where: { restaurantId },
            orderBy: { tableNumber: 'asc' },
        });
    }
    findTableById(restaurantId, id) {
        return this.prisma.table.findFirst({ where: { id, restaurantId } });
    }
    findTableByNumber(restaurantId, tableNumber) {
        return this.prisma.table.findUnique({
            where: { restaurantId_tableNumber: { restaurantId, tableNumber } },
        });
    }
    createTable(restaurantId, dto) {
        return this.prisma.table.create({
            data: {
                restaurantId,
                tableNumber: dto.tableNumber,
                floorName: dto.floorName ?? 'Ground Floor',
                capacity: dto.capacity ?? 4,
            },
        });
    }
    updateTable(id, dto) {
        return this.prisma.table.update({ where: { id }, data: dto });
    }
    deleteTable(id) {
        return this.prisma.table.delete({ where: { id } });
    }
    findCategories(restaurantId) {
        return this.prisma.category.findMany({
            where: { restaurantId },
            orderBy: { sortOrder: 'asc' },
            include: { _count: { select: { menuItems: true } } },
        });
    }
    findCategoryById(restaurantId, id) {
        return this.prisma.category.findFirst({ where: { id, restaurantId } });
    }
    createCategory(restaurantId, dto) {
        return this.prisma.category.create({
            data: { restaurantId, ...dto },
        });
    }
    updateCategory(id, dto) {
        return this.prisma.category.update({ where: { id }, data: dto });
    }
    deleteCategory(id) {
        return this.prisma.category.delete({ where: { id } });
    }
    findMenuItems(restaurantId) {
        return this.prisma.menuItem.findMany({
            where: { restaurantId },
            orderBy: [{ category: { sortOrder: 'asc' } }, { name: 'asc' }],
            include: { category: { select: { id: true, name: true } } },
        });
    }
    findMenuItemById(restaurantId, id) {
        return this.prisma.menuItem.findFirst({ where: { id, restaurantId } });
    }
    createMenuItem(restaurantId, dto) {
        return this.prisma.menuItem.create({
            data: {
                restaurantId,
                categoryId: dto.categoryId,
                name: dto.name,
                description: dto.description,
                price: dto.price,
                costPrice: dto.costPrice ?? 0,
                imageUrl: dto.imageUrl,
                isVeg: dto.isVeg ?? false,
                isAvailable: dto.isAvailable ?? true,
                prepTimeMins: dto.prepTimeMins ?? 15,
                variants: dto.variants ?? [],
                addons: dto.addons ?? [],
            },
            include: { category: { select: { id: true, name: true } } },
        });
    }
    updateMenuItem(id, dto) {
        return this.prisma.menuItem.update({
            where: { id },
            data: dto,
            include: { category: { select: { id: true, name: true } } },
        });
    }
    deleteMenuItem(id) {
        return this.prisma.menuItem.delete({ where: { id } });
    }
    findExpenses(restaurantId) {
        return this.prisma.expense.findMany({
            where: { restaurantId },
            orderBy: { expenseDate: 'desc' },
        });
    }
    findExpenseById(restaurantId, id) {
        return this.prisma.expense.findFirst({ where: { id, restaurantId } });
    }
    createExpense(restaurantId, dto) {
        return this.prisma.expense.create({
            data: {
                restaurantId,
                title: dto.title,
                category: dto.category,
                amount: dto.amount,
                expenseDate: dto.expenseDate ? new Date(dto.expenseDate) : new Date(),
                notes: dto.notes,
            },
        });
    }
    deleteExpense(id) {
        return this.prisma.expense.delete({ where: { id } });
    }
    async getDailyClosingSourceData(restaurantId, dayStart, dayEnd) {
        const [orders, expenses, existingReport] = await Promise.all([
            this.prisma.order.findMany({
                where: {
                    restaurantId,
                    createdAt: { gte: dayStart, lte: dayEnd },
                },
                include: { items: true },
            }),
            this.prisma.expense.findMany({
                where: {
                    restaurantId,
                    expenseDate: { gte: dayStart, lte: dayEnd },
                },
            }),
            this.prisma.dailyClosingReport.findUnique({
                where: {
                    restaurantId_reportDate: {
                        restaurantId,
                        reportDate: dayStart,
                    },
                },
            }),
        ]);
        return { orders, expenses, existingReport };
    }
    upsertDailyClosingReport(data) {
        return this.prisma.dailyClosingReport.upsert({
            where: {
                restaurantId_reportDate: {
                    restaurantId: data.restaurantId,
                    reportDate: data.reportDate,
                },
            },
            update: data,
            create: data,
            include: {
                closedBy: { select: { id: true, name: true, role: true } },
            },
        });
    }
    findDailyClosingReports(restaurantId) {
        return this.prisma.dailyClosingReport.findMany({
            where: { restaurantId },
            orderBy: { reportDate: 'desc' },
            include: {
                closedBy: { select: { id: true, name: true, role: true } },
            },
        });
    }
};
exports.TenantRepository = TenantRepository;
exports.TenantRepository = TenantRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TenantRepository);
//# sourceMappingURL=tenant.repository.js.map
import { Injectable } from '@nestjs/common';
import { OrderStatus, Role, TableStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreateCategoryDto,
  CreateExpenseDto,
  CreateMenuItemDto,
  CreateTableDto,
  UpdateCategoryDto,
  UpdateMenuItemDto,
  UpdateStaffDto,
  UpdateTableDto,
} from './dto/tenant.dto';

@Injectable()
export class TenantRepository {
  constructor(private readonly prisma: PrismaService) {}

  findRestaurantWithPlan(restaurantId: string) {
    return this.prisma.restaurant.findUnique({
      where: { id: restaurantId },
      include: { plan: true },
    });
  }

  async getAnalyticsData(restaurantId: string, days: number) {
    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );
    const rangeStart = new Date(startOfToday);
    rangeStart.setDate(rangeStart.getDate() - (days - 1));

    const [
      todayOrders,
      activeTables,
      rangeOrders,
      rangeExpenses,
      topItemsRaw,
    ] = await Promise.all([
      this.prisma.order.findMany({
        where: {
          restaurantId,
          createdAt: { gte: startOfToday },
          status: { not: OrderStatus.CANCELLED },
        },
        include: { items: true },
      }),
      this.prisma.table.count({
        where: { restaurantId, status: TableStatus.OCCUPIED },
      }),
      this.prisma.order.findMany({
        where: {
          restaurantId,
          createdAt: { gte: rangeStart },
          status: { not: OrderStatus.CANCELLED },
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
            status: { not: OrderStatus.CANCELLED },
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

  // Staff
  countStaff(restaurantId: string) {
    return this.prisma.user.count({ where: { restaurantId } });
  }

  findStaff(restaurantId: string) {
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

  findUserByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });
  }

  findStaffById(restaurantId: string, id: string) {
    return this.prisma.user.findFirst({ where: { id, restaurantId } });
  }

  createStaff(data: {
    restaurantId: string;
    name: string;
    email: string;
    phone?: string;
    passwordHash: string;
    role: Role;
  }) {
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

  updateStaff(id: string, dto: UpdateStaffDto) {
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

  deleteStaff(id: string) {
    return this.prisma.user.delete({ where: { id } });
  }

  // Tables
  countTables(restaurantId: string) {
    return this.prisma.table.count({ where: { restaurantId } });
  }

  findTables(restaurantId: string) {
    return this.prisma.table.findMany({
      where: { restaurantId },
      orderBy: { tableNumber: 'asc' },
    });
  }

  findTableById(restaurantId: string, id: string) {
    return this.prisma.table.findFirst({ where: { id, restaurantId } });
  }

  findTableByNumber(restaurantId: string, tableNumber: string) {
    return this.prisma.table.findUnique({
      where: { restaurantId_tableNumber: { restaurantId, tableNumber } },
    });
  }

  createTable(restaurantId: string, dto: CreateTableDto) {
    return this.prisma.table.create({
      data: {
        restaurantId,
        tableNumber: dto.tableNumber,
        floorName: dto.floorName ?? 'Ground Floor',
        capacity: dto.capacity ?? 4,
      },
    });
  }

  updateTable(id: string, dto: UpdateTableDto) {
    return this.prisma.table.update({ where: { id }, data: dto });
  }

  deleteTable(id: string) {
    return this.prisma.table.delete({ where: { id } });
  }

  // Categories
  findCategories(restaurantId: string) {
    return this.prisma.category.findMany({
      where: { restaurantId },
      orderBy: { sortOrder: 'asc' },
      include: { _count: { select: { menuItems: true } } },
    });
  }

  findCategoryById(restaurantId: string, id: string) {
    return this.prisma.category.findFirst({ where: { id, restaurantId } });
  }

  createCategory(restaurantId: string, dto: CreateCategoryDto) {
    return this.prisma.category.create({
      data: { restaurantId, ...dto },
    });
  }

  updateCategory(id: string, dto: UpdateCategoryDto) {
    return this.prisma.category.update({ where: { id }, data: dto });
  }

  deleteCategory(id: string) {
    return this.prisma.category.delete({ where: { id } });
  }

  // Menu Items
  findMenuItems(restaurantId: string) {
    return this.prisma.menuItem.findMany({
      where: { restaurantId },
      orderBy: [{ category: { sortOrder: 'asc' } }, { name: 'asc' }],
      include: { category: { select: { id: true, name: true } } },
    });
  }

  findMenuItemById(restaurantId: string, id: string) {
    return this.prisma.menuItem.findFirst({ where: { id, restaurantId } });
  }

  createMenuItem(restaurantId: string, dto: CreateMenuItemDto) {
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

  updateMenuItem(id: string, dto: UpdateMenuItemDto) {
    return this.prisma.menuItem.update({
      where: { id },
      data: dto,
      include: { category: { select: { id: true, name: true } } },
    });
  }

  deleteMenuItem(id: string) {
    return this.prisma.menuItem.delete({ where: { id } });
  }

  // Expenses
  findExpenses(restaurantId: string) {
    return this.prisma.expense.findMany({
      where: { restaurantId },
      orderBy: { expenseDate: 'desc' },
    });
  }

  findExpenseById(restaurantId: string, id: string) {
    return this.prisma.expense.findFirst({ where: { id, restaurantId } });
  }

  createExpense(restaurantId: string, dto: CreateExpenseDto) {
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

  deleteExpense(id: string) {
    return this.prisma.expense.delete({ where: { id } });
  }

  // Daily Closing
  async getDailyClosingSourceData(restaurantId: string, dayStart: Date, dayEnd: Date) {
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

  upsertDailyClosingReport(data: {
    restaurantId: string;
    reportDate: Date;
    totalOrders: number;
    cancelledOrders: number;
    cashSales: number;
    onlineSales: number;
    totalVat: number;
    totalDiscounts: number;
    totalExpenses: number;
    estimatedCogs: number;
    netProfit: number;
    closedById: string;
  }) {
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

  findDailyClosingReports(restaurantId: string) {
    return this.prisma.dailyClosingReport.findMany({
      where: { restaurantId },
      orderBy: { reportDate: 'desc' },
      include: {
        closedBy: { select: { id: true, name: true, role: true } },
      },
    });
  }
}

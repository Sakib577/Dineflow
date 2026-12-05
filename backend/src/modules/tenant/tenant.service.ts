import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { OrderStatus, PaymentMethod, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { EventsGateway } from '../realtime/events.gateway';
import {
  CreateCategoryDto,
  CreateExpenseDto,
  CreateMenuItemDto,
  CreateStaffDto,
  CreateTableDto,
  UpdateCategoryDto,
  UpdateMenuItemDto,
  UpdateStaffDto,
  UpdateTableDto,
} from './dto/tenant.dto';
import { TenantRepository } from './tenant.repository';

@Injectable()
export class TenantService {
  constructor(
    private readonly tenantRepo: TenantRepository,
    private readonly eventsGateway: EventsGateway,
  ) {}

  async getAnalytics(restaurantId: string, range: string) {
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

    const salesDayMap = new Map<
      string,
      { date: string; sales: number; expenses: number; orders: number }
    >();
    const orderTypeMap = new Map<string, number>();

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

      orderTypeMap.set(
        order.orderType,
        (orderTypeMap.get(order.orderType) ?? 0) + 1,
      );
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

    const salesByDay = Array.from(salesDayMap.values()).sort((a, b) =>
      a.date.localeCompare(b.date),
    );
    const topSellingItems = raw.topItemsRaw.map((item) => ({
      menuItemId: item.menuItemId,
      name: item.itemNameSnapshot,
      quantitySold: item._sum.quantity ?? 0,
    }));
    const orderTypeBreakdown = Array.from(orderTypeMap.entries()).map(
      ([type, count]) => ({ type, count }),
    );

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

  // Staff
  listStaff(restaurantId: string) {
    return this.tenantRepo.findStaff(restaurantId);
  }

  async createStaff(restaurantId: string, dto: CreateStaffDto) {
    if (dto.role === Role.SUPER_ADMIN || dto.role === Role.OWNER) {
      throw new BadRequestException('Cannot assign SUPER_ADMIN or OWNER role via staff creation');
    }

    const [restaurant, currentCount, existingEmail] = await Promise.all([
      this.tenantRepo.findRestaurantWithPlan(restaurantId),
      this.tenantRepo.countStaff(restaurantId),
      this.tenantRepo.findUserByEmail(dto.email),
    ]);

    if (!restaurant) throw new NotFoundException('Restaurant not found');
    if (existingEmail) throw new ConflictException('Email already in use');
    if (currentCount >= restaurant.plan.maxStaff) {
      throw new ForbiddenException(
        `Staff limit (${restaurant.plan.maxStaff}) reached for ${restaurant.plan.name} plan`,
      );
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

  async updateStaff(restaurantId: string, id: string, dto: UpdateStaffDto) {
    const existing = await this.tenantRepo.findStaffById(restaurantId, id);
    if (!existing) throw new NotFoundException('Staff member not found');
    if (dto.role === Role.SUPER_ADMIN) {
      throw new BadRequestException('Invalid role assignment');
    }
    return this.tenantRepo.updateStaff(id, dto);
  }

  async deleteStaff(restaurantId: string, id: string) {
    const existing = await this.tenantRepo.findStaffById(restaurantId, id);
    if (!existing) throw new NotFoundException('Staff member not found');
    if (existing.role === Role.OWNER) {
      throw new BadRequestException('Cannot delete restaurant owner');
    }
    await this.tenantRepo.deleteStaff(id);
    return { deleted: true };
  }

  // Tables
  listTables(restaurantId: string) {
    return this.tenantRepo.findTables(restaurantId);
  }

  async createTable(restaurantId: string, dto: CreateTableDto) {
    const [restaurant, currentCount, duplicate] = await Promise.all([
      this.tenantRepo.findRestaurantWithPlan(restaurantId),
      this.tenantRepo.countTables(restaurantId),
      this.tenantRepo.findTableByNumber(restaurantId, dto.tableNumber),
    ]);

    if (!restaurant) throw new NotFoundException('Restaurant not found');
    if (duplicate) throw new ConflictException(`Table ${dto.tableNumber} already exists`);
    if (currentCount >= restaurant.plan.maxTables) {
      throw new ForbiddenException(
        `Table limit (${restaurant.plan.maxTables}) reached for ${restaurant.plan.name} plan`,
      );
    }

    return this.tenantRepo.createTable(restaurantId, dto);
  }

  async updateTable(restaurantId: string, id: string, dto: UpdateTableDto) {
    const existing = await this.tenantRepo.findTableById(restaurantId, id);
    if (!existing) throw new NotFoundException('Table not found');
    const updated = await this.tenantRepo.updateTable(id, dto);
    this.eventsGateway.emitTableUpdated(restaurantId, updated);
    return updated;
  }

  async deleteTable(restaurantId: string, id: string) {
    const existing = await this.tenantRepo.findTableById(restaurantId, id);
    if (!existing) throw new NotFoundException('Table not found');
    await this.tenantRepo.deleteTable(id);
    return { deleted: true };
  }

  // Categories
  listCategories(restaurantId: string) {
    return this.tenantRepo.findCategories(restaurantId);
  }

  createCategory(restaurantId: string, dto: CreateCategoryDto) {
    return this.tenantRepo.createCategory(restaurantId, dto);
  }

  async updateCategory(restaurantId: string, id: string, dto: UpdateCategoryDto) {
    const existing = await this.tenantRepo.findCategoryById(restaurantId, id);
    if (!existing) throw new NotFoundException('Category not found');
    return this.tenantRepo.updateCategory(id, dto);
  }

  async deleteCategory(restaurantId: string, id: string) {
    const existing = await this.tenantRepo.findCategoryById(restaurantId, id);
    if (!existing) throw new NotFoundException('Category not found');
    await this.tenantRepo.deleteCategory(id);
    return { deleted: true };
  }

  // Menu Items
  listMenuItems(restaurantId: string) {
    return this.tenantRepo.findMenuItems(restaurantId);
  }

  async createMenuItem(restaurantId: string, dto: CreateMenuItemDto) {
    const category = await this.tenantRepo.findCategoryById(
      restaurantId,
      dto.categoryId,
    );
    if (!category) throw new NotFoundException('Category not found');
    return this.tenantRepo.createMenuItem(restaurantId, dto);
  }

  async updateMenuItem(restaurantId: string, id: string, dto: UpdateMenuItemDto) {
    const existing = await this.tenantRepo.findMenuItemById(restaurantId, id);
    if (!existing) throw new NotFoundException('Menu item not found');
    return this.tenantRepo.updateMenuItem(id, dto);
  }

  async toggleMenuItemAvailability(restaurantId: string, id: string) {
    const existing = await this.tenantRepo.findMenuItemById(restaurantId, id);
    if (!existing) throw new NotFoundException('Menu item not found');
    const updated = await this.tenantRepo.updateMenuItem(id, {
      isAvailable: !existing.isAvailable,
    });
    this.eventsGateway.emitMenuAvailabilityChanged(restaurantId, updated);
    return updated;
  }

  async deleteMenuItem(restaurantId: string, id: string) {
    const existing = await this.tenantRepo.findMenuItemById(restaurantId, id);
    if (!existing) throw new NotFoundException('Menu item not found');
    await this.tenantRepo.deleteMenuItem(id);
    return { deleted: true };
  }

  // Expenses
  listExpenses(restaurantId: string) {
    return this.tenantRepo.findExpenses(restaurantId);
  }

  createExpense(restaurantId: string, dto: CreateExpenseDto) {
    return this.tenantRepo.createExpense(restaurantId, dto);
  }

  async deleteExpense(restaurantId: string, id: string) {
    const existing = await this.tenantRepo.findExpenseById(restaurantId, id);
    if (!existing) throw new NotFoundException('Expense not found');
    await this.tenantRepo.deleteExpense(id);
    return { deleted: true };
  }

  // Daily Closing Z-Report
  async createDailyClosing(
    restaurantId: string,
    closedById: string,
    reportDateStr: string,
  ) {
    const dateOnly = reportDateStr.slice(0, 10);
    const dayStart = new Date(`${dateOnly}T00:00:00.000Z`);
    const dayEnd = new Date(`${dateOnly}T23:59:59.999Z`);

    const { orders, expenses } = await this.tenantRepo.getDailyClosingSourceData(
      restaurantId,
      dayStart,
      dayEnd,
    );

    let totalOrders = 0;
    let cancelledOrders = 0;
    let cashSales = 0;
    let onlineSales = 0;
    let totalVat = 0;
    let totalDiscounts = 0;
    let estimatedCogs = 0;

    for (const order of orders) {
      if (order.status === OrderStatus.CANCELLED) {
        cancelledOrders += 1;
        continue;
      }
      if (order.status === OrderStatus.COMPLETED) {
        totalOrders += 1;
        const amount = Number(order.totalAmount);
        if (order.paymentMethod === PaymentMethod.ONLINE) {
          onlineSales += amount;
        } else {
          cashSales += amount;
        }
        totalVat += Number(order.vatAmount);
        totalDiscounts += Number(order.discountAmount);
        for (const item of order.items) {
          estimatedCogs += Number(item.costSnapshot) * item.quantity;
        }
      }
    }

    const totalExpenses = expenses.reduce(
      (sum, e) => sum + Number(e.amount),
      0,
    );
    const grossSales = cashSales + onlineSales;
    const netProfit = grossSales - totalVat - estimatedCogs - totalExpenses;

    const round2 = (n: number) => Math.round(n * 100) / 100;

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

  listDailyClosingReports(restaurantId: string) {
    return this.tenantRepo.findDailyClosingReports(restaurantId);
  }
}

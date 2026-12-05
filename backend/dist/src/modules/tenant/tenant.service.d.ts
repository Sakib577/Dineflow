import { EventsGateway } from '../realtime/events.gateway';
import { CreateCategoryDto, CreateExpenseDto, CreateMenuItemDto, CreateStaffDto, CreateTableDto, UpdateCategoryDto, UpdateMenuItemDto, UpdateStaffDto, UpdateTableDto } from './dto/tenant.dto';
import { TenantRepository } from './tenant.repository';
export declare class TenantService {
    private readonly tenantRepo;
    private readonly eventsGateway;
    constructor(tenantRepo: TenantRepository, eventsGateway: EventsGateway);
    getAnalytics(restaurantId: string, range: string): Promise<{
        todaySales: number;
        todayOrders: number;
        activeTables: number;
        estimatedProfit: number;
        salesByDay: {
            date: string;
            sales: number;
            expenses: number;
            orders: number;
        }[];
        topSellingItems: {
            menuItemId: string;
            name: string;
            quantitySold: number;
        }[];
        orderTypeBreakdown: {
            type: string;
            count: number;
        }[];
    }>;
    listStaff(restaurantId: string): import(".prisma/client").Prisma.PrismaPromise<{
        id: string;
        name: string;
        createdAt: Date;
        email: string;
        phone: string | null;
        role: import(".prisma/client").$Enums.Role;
        isActive: boolean;
    }[]>;
    createStaff(restaurantId: string, dto: CreateStaffDto): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        email: string;
        phone: string | null;
        role: import(".prisma/client").$Enums.Role;
        isActive: boolean;
    }>;
    updateStaff(restaurantId: string, id: string, dto: UpdateStaffDto): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        email: string;
        phone: string | null;
        role: import(".prisma/client").$Enums.Role;
        isActive: boolean;
    }>;
    deleteStaff(restaurantId: string, id: string): Promise<{
        deleted: boolean;
    }>;
    listTables(restaurantId: string): import(".prisma/client").Prisma.PrismaPromise<{
        id: string;
        createdAt: Date;
        restaurantId: string;
        qrToken: string;
        tableNumber: string;
        floorName: string;
        capacity: number;
        status: import(".prisma/client").$Enums.TableStatus;
    }[]>;
    createTable(restaurantId: string, dto: CreateTableDto): Promise<{
        id: string;
        createdAt: Date;
        restaurantId: string;
        qrToken: string;
        tableNumber: string;
        floorName: string;
        capacity: number;
        status: import(".prisma/client").$Enums.TableStatus;
    }>;
    updateTable(restaurantId: string, id: string, dto: UpdateTableDto): Promise<{
        id: string;
        createdAt: Date;
        restaurantId: string;
        qrToken: string;
        tableNumber: string;
        floorName: string;
        capacity: number;
        status: import(".prisma/client").$Enums.TableStatus;
    }>;
    deleteTable(restaurantId: string, id: string): Promise<{
        deleted: boolean;
    }>;
    listCategories(restaurantId: string): import(".prisma/client").Prisma.PrismaPromise<({
        _count: {
            menuItems: number;
        };
    } & {
        id: string;
        name: string;
        createdAt: Date;
        restaurantId: string;
        isActive: boolean;
        sortOrder: number;
    })[]>;
    createCategory(restaurantId: string, dto: CreateCategoryDto): import(".prisma/client").Prisma.Prisma__CategoryClient<{
        id: string;
        name: string;
        createdAt: Date;
        restaurantId: string;
        isActive: boolean;
        sortOrder: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    updateCategory(restaurantId: string, id: string, dto: UpdateCategoryDto): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        restaurantId: string;
        isActive: boolean;
        sortOrder: number;
    }>;
    deleteCategory(restaurantId: string, id: string): Promise<{
        deleted: boolean;
    }>;
    listMenuItems(restaurantId: string): import(".prisma/client").Prisma.PrismaPromise<({
        category: {
            id: string;
            name: string;
        };
    } & {
        id: string;
        name: string;
        createdAt: Date;
        restaurantId: string;
        updatedAt: Date;
        description: string | null;
        price: import("@prisma/client/runtime/library").Decimal;
        costPrice: import("@prisma/client/runtime/library").Decimal;
        imageUrl: string | null;
        isVeg: boolean;
        isAvailable: boolean;
        prepTimeMins: number;
        variants: import("@prisma/client/runtime/library").JsonValue;
        addons: import("@prisma/client/runtime/library").JsonValue;
        categoryId: string;
    })[]>;
    createMenuItem(restaurantId: string, dto: CreateMenuItemDto): Promise<{
        category: {
            id: string;
            name: string;
        };
    } & {
        id: string;
        name: string;
        createdAt: Date;
        restaurantId: string;
        updatedAt: Date;
        description: string | null;
        price: import("@prisma/client/runtime/library").Decimal;
        costPrice: import("@prisma/client/runtime/library").Decimal;
        imageUrl: string | null;
        isVeg: boolean;
        isAvailable: boolean;
        prepTimeMins: number;
        variants: import("@prisma/client/runtime/library").JsonValue;
        addons: import("@prisma/client/runtime/library").JsonValue;
        categoryId: string;
    }>;
    updateMenuItem(restaurantId: string, id: string, dto: UpdateMenuItemDto): Promise<{
        category: {
            id: string;
            name: string;
        };
    } & {
        id: string;
        name: string;
        createdAt: Date;
        restaurantId: string;
        updatedAt: Date;
        description: string | null;
        price: import("@prisma/client/runtime/library").Decimal;
        costPrice: import("@prisma/client/runtime/library").Decimal;
        imageUrl: string | null;
        isVeg: boolean;
        isAvailable: boolean;
        prepTimeMins: number;
        variants: import("@prisma/client/runtime/library").JsonValue;
        addons: import("@prisma/client/runtime/library").JsonValue;
        categoryId: string;
    }>;
    toggleMenuItemAvailability(restaurantId: string, id: string): Promise<{
        category: {
            id: string;
            name: string;
        };
    } & {
        id: string;
        name: string;
        createdAt: Date;
        restaurantId: string;
        updatedAt: Date;
        description: string | null;
        price: import("@prisma/client/runtime/library").Decimal;
        costPrice: import("@prisma/client/runtime/library").Decimal;
        imageUrl: string | null;
        isVeg: boolean;
        isAvailable: boolean;
        prepTimeMins: number;
        variants: import("@prisma/client/runtime/library").JsonValue;
        addons: import("@prisma/client/runtime/library").JsonValue;
        categoryId: string;
    }>;
    deleteMenuItem(restaurantId: string, id: string): Promise<{
        deleted: boolean;
    }>;
    listExpenses(restaurantId: string): import(".prisma/client").Prisma.PrismaPromise<{
        id: string;
        restaurantId: string;
        category: string;
        title: string;
        amount: import("@prisma/client/runtime/library").Decimal;
        expenseDate: Date;
        notes: string | null;
    }[]>;
    createExpense(restaurantId: string, dto: CreateExpenseDto): import(".prisma/client").Prisma.Prisma__ExpenseClient<{
        id: string;
        restaurantId: string;
        category: string;
        title: string;
        amount: import("@prisma/client/runtime/library").Decimal;
        expenseDate: Date;
        notes: string | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    deleteExpense(restaurantId: string, id: string): Promise<{
        deleted: boolean;
    }>;
    createDailyClosing(restaurantId: string, closedById: string, reportDateStr: string): Promise<{
        closedBy: {
            id: string;
            name: string;
            role: import(".prisma/client").$Enums.Role;
        };
    } & {
        id: string;
        createdAt: Date;
        restaurantId: string;
        reportDate: Date;
        totalOrders: number;
        cancelledOrders: number;
        cashSales: import("@prisma/client/runtime/library").Decimal;
        onlineSales: import("@prisma/client/runtime/library").Decimal;
        totalVat: import("@prisma/client/runtime/library").Decimal;
        totalDiscounts: import("@prisma/client/runtime/library").Decimal;
        totalExpenses: import("@prisma/client/runtime/library").Decimal;
        estimatedCogs: import("@prisma/client/runtime/library").Decimal;
        netProfit: import("@prisma/client/runtime/library").Decimal;
        closedById: string;
    }>;
    listDailyClosingReports(restaurantId: string): import(".prisma/client").Prisma.PrismaPromise<({
        closedBy: {
            id: string;
            name: string;
            role: import(".prisma/client").$Enums.Role;
        };
    } & {
        id: string;
        createdAt: Date;
        restaurantId: string;
        reportDate: Date;
        totalOrders: number;
        cancelledOrders: number;
        cashSales: import("@prisma/client/runtime/library").Decimal;
        onlineSales: import("@prisma/client/runtime/library").Decimal;
        totalVat: import("@prisma/client/runtime/library").Decimal;
        totalDiscounts: import("@prisma/client/runtime/library").Decimal;
        totalExpenses: import("@prisma/client/runtime/library").Decimal;
        estimatedCogs: import("@prisma/client/runtime/library").Decimal;
        netProfit: import("@prisma/client/runtime/library").Decimal;
        closedById: string;
    })[]>;
}

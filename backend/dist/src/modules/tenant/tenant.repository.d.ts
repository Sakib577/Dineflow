import { Role } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCategoryDto, CreateExpenseDto, CreateMenuItemDto, CreateTableDto, UpdateCategoryDto, UpdateMenuItemDto, UpdateStaffDto, UpdateTableDto } from './dto/tenant.dto';
export declare class TenantRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findRestaurantWithPlan(restaurantId: string): import(".prisma/client").Prisma.Prisma__RestaurantClient<({
        plan: {
            id: string;
            tier: import(".prisma/client").$Enums.SubscriptionTier;
            name: string;
            monthlyPrice: import("@prisma/client/runtime/library").Decimal;
            maxTables: number;
            maxStaff: number;
            commissionRate: import("@prisma/client/runtime/library").Decimal;
            features: import("@prisma/client/runtime/library").JsonValue;
            createdAt: Date;
        };
    } & {
        id: string;
        name: string;
        createdAt: Date;
        phone: string;
        isActive: boolean;
        updatedAt: Date;
        slug: string;
        description: string | null;
        logoUrl: string | null;
        address: string;
        currencySymbol: string;
        vatPercentage: import("@prisma/client/runtime/library").Decimal;
        defaultDeliveryFee: import("@prisma/client/runtime/library").Decimal;
        planId: string;
        subscriptionStatus: import(".prisma/client").$Enums.SubscriptionStatus;
        subscriptionEndsAt: Date;
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    getAnalyticsData(restaurantId: string, days: number): Promise<{
        todayOrders: ({
            items: {
                id: string;
                orderId: string;
                menuItemId: string;
                quantity: number;
                selectedVariant: import("@prisma/client/runtime/library").JsonValue | null;
                selectedAddons: import("@prisma/client/runtime/library").JsonValue;
                specialNotes: string | null;
                itemNameSnapshot: string;
                unitPrice: import("@prisma/client/runtime/library").Decimal;
                costSnapshot: import("@prisma/client/runtime/library").Decimal;
                isPrepared: boolean;
            }[];
        } & {
            id: string;
            createdAt: Date;
            restaurantId: string;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.OrderStatus;
            orderType: import(".prisma/client").$Enums.OrderType;
            tableId: string | null;
            discountAmount: import("@prisma/client/runtime/library").Decimal;
            paymentMethod: import(".prisma/client").$Enums.PaymentMethod;
            customerName: string | null;
            customerPhone: string | null;
            deliveryAddress: string | null;
            kitchenNotes: string | null;
            offlineClientUuid: string | null;
            riderId: string | null;
            orderNumber: string;
            waiterId: string | null;
            subtotal: import("@prisma/client/runtime/library").Decimal;
            vatAmount: import("@prisma/client/runtime/library").Decimal;
            deliveryFee: import("@prisma/client/runtime/library").Decimal;
            platformCommission: import("@prisma/client/runtime/library").Decimal;
            totalAmount: import("@prisma/client/runtime/library").Decimal;
            paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
            deliveryOtp: string | null;
        })[];
        activeTables: number;
        rangeOrders: {
            createdAt: Date;
            items: {
                quantity: number;
                costSnapshot: import("@prisma/client/runtime/library").Decimal;
            }[];
            orderType: import(".prisma/client").$Enums.OrderType;
            vatAmount: import("@prisma/client/runtime/library").Decimal;
            totalAmount: import("@prisma/client/runtime/library").Decimal;
        }[];
        rangeExpenses: {
            amount: import("@prisma/client/runtime/library").Decimal;
            expenseDate: Date;
        }[];
        topItemsRaw: (import(".prisma/client").Prisma.PickEnumerable<import(".prisma/client").Prisma.OrderItemGroupByOutputType, ("menuItemId" | "itemNameSnapshot")[]> & {
            _sum: {
                quantity: number | null;
            };
        })[];
    }>;
    countStaff(restaurantId: string): import(".prisma/client").Prisma.PrismaPromise<number>;
    findStaff(restaurantId: string): import(".prisma/client").Prisma.PrismaPromise<{
        id: string;
        name: string;
        createdAt: Date;
        email: string;
        phone: string | null;
        role: import(".prisma/client").$Enums.Role;
        isActive: boolean;
    }[]>;
    findUserByEmail(email: string): import(".prisma/client").Prisma.Prisma__UserClient<{
        id: string;
        name: string;
        createdAt: Date;
        email: string;
        restaurantId: string | null;
        phone: string | null;
        passwordHash: string;
        role: import(".prisma/client").$Enums.Role;
        isActive: boolean;
        updatedAt: Date;
    } | null, null, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    findStaffById(restaurantId: string, id: string): import(".prisma/client").Prisma.Prisma__UserClient<{
        id: string;
        name: string;
        createdAt: Date;
        email: string;
        restaurantId: string | null;
        phone: string | null;
        passwordHash: string;
        role: import(".prisma/client").$Enums.Role;
        isActive: boolean;
        updatedAt: Date;
    } | null, null, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    createStaff(data: {
        restaurantId: string;
        name: string;
        email: string;
        phone?: string;
        passwordHash: string;
        role: Role;
    }): import(".prisma/client").Prisma.Prisma__UserClient<{
        id: string;
        name: string;
        createdAt: Date;
        email: string;
        phone: string | null;
        role: import(".prisma/client").$Enums.Role;
        isActive: boolean;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    updateStaff(id: string, dto: UpdateStaffDto): import(".prisma/client").Prisma.Prisma__UserClient<{
        id: string;
        name: string;
        createdAt: Date;
        email: string;
        phone: string | null;
        role: import(".prisma/client").$Enums.Role;
        isActive: boolean;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    deleteStaff(id: string): import(".prisma/client").Prisma.Prisma__UserClient<{
        id: string;
        name: string;
        createdAt: Date;
        email: string;
        restaurantId: string | null;
        phone: string | null;
        passwordHash: string;
        role: import(".prisma/client").$Enums.Role;
        isActive: boolean;
        updatedAt: Date;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    countTables(restaurantId: string): import(".prisma/client").Prisma.PrismaPromise<number>;
    findTables(restaurantId: string): import(".prisma/client").Prisma.PrismaPromise<{
        id: string;
        createdAt: Date;
        restaurantId: string;
        qrToken: string;
        tableNumber: string;
        floorName: string;
        capacity: number;
        status: import(".prisma/client").$Enums.TableStatus;
    }[]>;
    findTableById(restaurantId: string, id: string): import(".prisma/client").Prisma.Prisma__TableClient<{
        id: string;
        createdAt: Date;
        restaurantId: string;
        qrToken: string;
        tableNumber: string;
        floorName: string;
        capacity: number;
        status: import(".prisma/client").$Enums.TableStatus;
    } | null, null, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    findTableByNumber(restaurantId: string, tableNumber: string): import(".prisma/client").Prisma.Prisma__TableClient<{
        id: string;
        createdAt: Date;
        restaurantId: string;
        qrToken: string;
        tableNumber: string;
        floorName: string;
        capacity: number;
        status: import(".prisma/client").$Enums.TableStatus;
    } | null, null, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    createTable(restaurantId: string, dto: CreateTableDto): import(".prisma/client").Prisma.Prisma__TableClient<{
        id: string;
        createdAt: Date;
        restaurantId: string;
        qrToken: string;
        tableNumber: string;
        floorName: string;
        capacity: number;
        status: import(".prisma/client").$Enums.TableStatus;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    updateTable(id: string, dto: UpdateTableDto): import(".prisma/client").Prisma.Prisma__TableClient<{
        id: string;
        createdAt: Date;
        restaurantId: string;
        qrToken: string;
        tableNumber: string;
        floorName: string;
        capacity: number;
        status: import(".prisma/client").$Enums.TableStatus;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    deleteTable(id: string): import(".prisma/client").Prisma.Prisma__TableClient<{
        id: string;
        createdAt: Date;
        restaurantId: string;
        qrToken: string;
        tableNumber: string;
        floorName: string;
        capacity: number;
        status: import(".prisma/client").$Enums.TableStatus;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    findCategories(restaurantId: string): import(".prisma/client").Prisma.PrismaPromise<({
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
    findCategoryById(restaurantId: string, id: string): import(".prisma/client").Prisma.Prisma__CategoryClient<{
        id: string;
        name: string;
        createdAt: Date;
        restaurantId: string;
        isActive: boolean;
        sortOrder: number;
    } | null, null, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    createCategory(restaurantId: string, dto: CreateCategoryDto): import(".prisma/client").Prisma.Prisma__CategoryClient<{
        id: string;
        name: string;
        createdAt: Date;
        restaurantId: string;
        isActive: boolean;
        sortOrder: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    updateCategory(id: string, dto: UpdateCategoryDto): import(".prisma/client").Prisma.Prisma__CategoryClient<{
        id: string;
        name: string;
        createdAt: Date;
        restaurantId: string;
        isActive: boolean;
        sortOrder: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    deleteCategory(id: string): import(".prisma/client").Prisma.Prisma__CategoryClient<{
        id: string;
        name: string;
        createdAt: Date;
        restaurantId: string;
        isActive: boolean;
        sortOrder: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    findMenuItems(restaurantId: string): import(".prisma/client").Prisma.PrismaPromise<({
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
    findMenuItemById(restaurantId: string, id: string): import(".prisma/client").Prisma.Prisma__MenuItemClient<{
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
    } | null, null, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    createMenuItem(restaurantId: string, dto: CreateMenuItemDto): import(".prisma/client").Prisma.Prisma__MenuItemClient<{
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
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    updateMenuItem(id: string, dto: UpdateMenuItemDto): import(".prisma/client").Prisma.Prisma__MenuItemClient<{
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
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    deleteMenuItem(id: string): import(".prisma/client").Prisma.Prisma__MenuItemClient<{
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
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    findExpenses(restaurantId: string): import(".prisma/client").Prisma.PrismaPromise<{
        id: string;
        restaurantId: string;
        category: string;
        title: string;
        amount: import("@prisma/client/runtime/library").Decimal;
        expenseDate: Date;
        notes: string | null;
    }[]>;
    findExpenseById(restaurantId: string, id: string): import(".prisma/client").Prisma.Prisma__ExpenseClient<{
        id: string;
        restaurantId: string;
        category: string;
        title: string;
        amount: import("@prisma/client/runtime/library").Decimal;
        expenseDate: Date;
        notes: string | null;
    } | null, null, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    createExpense(restaurantId: string, dto: CreateExpenseDto): import(".prisma/client").Prisma.Prisma__ExpenseClient<{
        id: string;
        restaurantId: string;
        category: string;
        title: string;
        amount: import("@prisma/client/runtime/library").Decimal;
        expenseDate: Date;
        notes: string | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    deleteExpense(id: string): import(".prisma/client").Prisma.Prisma__ExpenseClient<{
        id: string;
        restaurantId: string;
        category: string;
        title: string;
        amount: import("@prisma/client/runtime/library").Decimal;
        expenseDate: Date;
        notes: string | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    getDailyClosingSourceData(restaurantId: string, dayStart: Date, dayEnd: Date): Promise<{
        orders: ({
            items: {
                id: string;
                orderId: string;
                menuItemId: string;
                quantity: number;
                selectedVariant: import("@prisma/client/runtime/library").JsonValue | null;
                selectedAddons: import("@prisma/client/runtime/library").JsonValue;
                specialNotes: string | null;
                itemNameSnapshot: string;
                unitPrice: import("@prisma/client/runtime/library").Decimal;
                costSnapshot: import("@prisma/client/runtime/library").Decimal;
                isPrepared: boolean;
            }[];
        } & {
            id: string;
            createdAt: Date;
            restaurantId: string;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.OrderStatus;
            orderType: import(".prisma/client").$Enums.OrderType;
            tableId: string | null;
            discountAmount: import("@prisma/client/runtime/library").Decimal;
            paymentMethod: import(".prisma/client").$Enums.PaymentMethod;
            customerName: string | null;
            customerPhone: string | null;
            deliveryAddress: string | null;
            kitchenNotes: string | null;
            offlineClientUuid: string | null;
            riderId: string | null;
            orderNumber: string;
            waiterId: string | null;
            subtotal: import("@prisma/client/runtime/library").Decimal;
            vatAmount: import("@prisma/client/runtime/library").Decimal;
            deliveryFee: import("@prisma/client/runtime/library").Decimal;
            platformCommission: import("@prisma/client/runtime/library").Decimal;
            totalAmount: import("@prisma/client/runtime/library").Decimal;
            paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
            deliveryOtp: string | null;
        })[];
        expenses: {
            id: string;
            restaurantId: string;
            category: string;
            title: string;
            amount: import("@prisma/client/runtime/library").Decimal;
            expenseDate: Date;
            notes: string | null;
        }[];
        existingReport: {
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
        } | null;
    }>;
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
    }): import(".prisma/client").Prisma.Prisma__DailyClosingReportClient<{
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
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    findDailyClosingReports(restaurantId: string): import(".prisma/client").Prisma.PrismaPromise<({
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

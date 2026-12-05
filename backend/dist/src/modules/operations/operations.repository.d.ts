import { OrderStatus, OrderType, PaymentMethod, Prisma, TableStatus } from '@prisma/client';
import { ComputedOrderLine } from '../../common/utils/order-calculator.util';
import { PrismaService } from '../../prisma/prisma.service';
export declare class OperationsRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findRestaurant(restaurantId: string): Prisma.Prisma__RestaurantClient<({
        plan: {
            id: string;
            tier: import(".prisma/client").$Enums.SubscriptionTier;
            name: string;
            monthlyPrice: Prisma.Decimal;
            maxTables: number;
            maxStaff: number;
            commissionRate: Prisma.Decimal;
            features: Prisma.JsonValue;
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
        vatPercentage: Prisma.Decimal;
        defaultDeliveryFee: Prisma.Decimal;
        planId: string;
        subscriptionStatus: import(".prisma/client").$Enums.SubscriptionStatus;
        subscriptionEndsAt: Date;
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, Prisma.PrismaClientOptions>;
    findTables(restaurantId: string): Prisma.PrismaPromise<{
        id: string;
        createdAt: Date;
        restaurantId: string;
        qrToken: string;
        tableNumber: string;
        floorName: string;
        capacity: number;
        status: import(".prisma/client").$Enums.TableStatus;
    }[]>;
    findCategoriesWithMenu(restaurantId: string): Prisma.PrismaPromise<({
        menuItems: {
            id: string;
            name: string;
            createdAt: Date;
            restaurantId: string;
            updatedAt: Date;
            description: string | null;
            price: Prisma.Decimal;
            costPrice: Prisma.Decimal;
            imageUrl: string | null;
            isVeg: boolean;
            isAvailable: boolean;
            prepTimeMins: number;
            variants: Prisma.JsonValue;
            addons: Prisma.JsonValue;
            categoryId: string;
        }[];
    } & {
        id: string;
        name: string;
        createdAt: Date;
        restaurantId: string;
        isActive: boolean;
        sortOrder: number;
    })[]>;
    findRiders(restaurantId: string): Prisma.PrismaPromise<{
        id: string;
        name: string;
        phone: string | null;
    }[]>;
    findActiveOrders(restaurantId: string): Prisma.PrismaPromise<({
        table: {
            id: string;
            createdAt: Date;
            restaurantId: string;
            qrToken: string;
            tableNumber: string;
            floorName: string;
            capacity: number;
            status: import(".prisma/client").$Enums.TableStatus;
        } | null;
        items: ({
            menuItem: {
                prepTimeMins: number;
            };
        } & {
            id: string;
            orderId: string;
            menuItemId: string;
            quantity: number;
            selectedVariant: Prisma.JsonValue | null;
            selectedAddons: Prisma.JsonValue;
            specialNotes: string | null;
            itemNameSnapshot: string;
            unitPrice: Prisma.Decimal;
            costSnapshot: Prisma.Decimal;
            isPrepared: boolean;
        })[];
        waiter: {
            id: string;
            name: string;
        } | null;
        rider: {
            id: string;
            name: string;
            phone: string | null;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        restaurantId: string;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.OrderStatus;
        orderType: import(".prisma/client").$Enums.OrderType;
        tableId: string | null;
        discountAmount: Prisma.Decimal;
        paymentMethod: import(".prisma/client").$Enums.PaymentMethod;
        customerName: string | null;
        customerPhone: string | null;
        deliveryAddress: string | null;
        kitchenNotes: string | null;
        offlineClientUuid: string | null;
        riderId: string | null;
        orderNumber: string;
        waiterId: string | null;
        subtotal: Prisma.Decimal;
        vatAmount: Prisma.Decimal;
        deliveryFee: Prisma.Decimal;
        platformCommission: Prisma.Decimal;
        totalAmount: Prisma.Decimal;
        paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
        deliveryOtp: string | null;
    })[]>;
    findOrderHistory(restaurantId: string, params: {
        date?: string;
        status?: OrderStatus;
        page: number;
        limit: number;
    }): Promise<{
        items: ({
            table: {
                id: string;
                createdAt: Date;
                restaurantId: string;
                qrToken: string;
                tableNumber: string;
                floorName: string;
                capacity: number;
                status: import(".prisma/client").$Enums.TableStatus;
            } | null;
            items: ({
                menuItem: {
                    prepTimeMins: number;
                };
            } & {
                id: string;
                orderId: string;
                menuItemId: string;
                quantity: number;
                selectedVariant: Prisma.JsonValue | null;
                selectedAddons: Prisma.JsonValue;
                specialNotes: string | null;
                itemNameSnapshot: string;
                unitPrice: Prisma.Decimal;
                costSnapshot: Prisma.Decimal;
                isPrepared: boolean;
            })[];
            waiter: {
                id: string;
                name: string;
            } | null;
            rider: {
                id: string;
                name: string;
                phone: string | null;
            } | null;
        } & {
            id: string;
            createdAt: Date;
            restaurantId: string;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.OrderStatus;
            orderType: import(".prisma/client").$Enums.OrderType;
            tableId: string | null;
            discountAmount: Prisma.Decimal;
            paymentMethod: import(".prisma/client").$Enums.PaymentMethod;
            customerName: string | null;
            customerPhone: string | null;
            deliveryAddress: string | null;
            kitchenNotes: string | null;
            offlineClientUuid: string | null;
            riderId: string | null;
            orderNumber: string;
            waiterId: string | null;
            subtotal: Prisma.Decimal;
            vatAmount: Prisma.Decimal;
            deliveryFee: Prisma.Decimal;
            platformCommission: Prisma.Decimal;
            totalAmount: Prisma.Decimal;
            paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
            deliveryOtp: string | null;
        })[];
        total: number;
    }>;
    findOrderById(restaurantId: string, id: string): Prisma.Prisma__OrderClient<({
        table: {
            id: string;
            createdAt: Date;
            restaurantId: string;
            qrToken: string;
            tableNumber: string;
            floorName: string;
            capacity: number;
            status: import(".prisma/client").$Enums.TableStatus;
        } | null;
        items: ({
            menuItem: {
                prepTimeMins: number;
            };
        } & {
            id: string;
            orderId: string;
            menuItemId: string;
            quantity: number;
            selectedVariant: Prisma.JsonValue | null;
            selectedAddons: Prisma.JsonValue;
            specialNotes: string | null;
            itemNameSnapshot: string;
            unitPrice: Prisma.Decimal;
            costSnapshot: Prisma.Decimal;
            isPrepared: boolean;
        })[];
        waiter: {
            id: string;
            name: string;
        } | null;
        rider: {
            id: string;
            name: string;
            phone: string | null;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        restaurantId: string;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.OrderStatus;
        orderType: import(".prisma/client").$Enums.OrderType;
        tableId: string | null;
        discountAmount: Prisma.Decimal;
        paymentMethod: import(".prisma/client").$Enums.PaymentMethod;
        customerName: string | null;
        customerPhone: string | null;
        deliveryAddress: string | null;
        kitchenNotes: string | null;
        offlineClientUuid: string | null;
        riderId: string | null;
        orderNumber: string;
        waiterId: string | null;
        subtotal: Prisma.Decimal;
        vatAmount: Prisma.Decimal;
        deliveryFee: Prisma.Decimal;
        platformCommission: Prisma.Decimal;
        totalAmount: Prisma.Decimal;
        paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
        deliveryOtp: string | null;
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, Prisma.PrismaClientOptions>;
    findOpenDineInOrderByTable(restaurantId: string, tableId: string): Prisma.Prisma__OrderClient<({
        table: {
            id: string;
            createdAt: Date;
            restaurantId: string;
            qrToken: string;
            tableNumber: string;
            floorName: string;
            capacity: number;
            status: import(".prisma/client").$Enums.TableStatus;
        } | null;
        items: ({
            menuItem: {
                prepTimeMins: number;
            };
        } & {
            id: string;
            orderId: string;
            menuItemId: string;
            quantity: number;
            selectedVariant: Prisma.JsonValue | null;
            selectedAddons: Prisma.JsonValue;
            specialNotes: string | null;
            itemNameSnapshot: string;
            unitPrice: Prisma.Decimal;
            costSnapshot: Prisma.Decimal;
            isPrepared: boolean;
        })[];
        waiter: {
            id: string;
            name: string;
        } | null;
        rider: {
            id: string;
            name: string;
            phone: string | null;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        restaurantId: string;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.OrderStatus;
        orderType: import(".prisma/client").$Enums.OrderType;
        tableId: string | null;
        discountAmount: Prisma.Decimal;
        paymentMethod: import(".prisma/client").$Enums.PaymentMethod;
        customerName: string | null;
        customerPhone: string | null;
        deliveryAddress: string | null;
        kitchenNotes: string | null;
        offlineClientUuid: string | null;
        riderId: string | null;
        orderNumber: string;
        waiterId: string | null;
        subtotal: Prisma.Decimal;
        vatAmount: Prisma.Decimal;
        deliveryFee: Prisma.Decimal;
        platformCommission: Prisma.Decimal;
        totalAmount: Prisma.Decimal;
        paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
        deliveryOtp: string | null;
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, Prisma.PrismaClientOptions>;
    findOrderByOfflineUuid(offlineClientUuid: string): Prisma.Prisma__OrderClient<({
        table: {
            id: string;
            createdAt: Date;
            restaurantId: string;
            qrToken: string;
            tableNumber: string;
            floorName: string;
            capacity: number;
            status: import(".prisma/client").$Enums.TableStatus;
        } | null;
        items: ({
            menuItem: {
                prepTimeMins: number;
            };
        } & {
            id: string;
            orderId: string;
            menuItemId: string;
            quantity: number;
            selectedVariant: Prisma.JsonValue | null;
            selectedAddons: Prisma.JsonValue;
            specialNotes: string | null;
            itemNameSnapshot: string;
            unitPrice: Prisma.Decimal;
            costSnapshot: Prisma.Decimal;
            isPrepared: boolean;
        })[];
        waiter: {
            id: string;
            name: string;
        } | null;
        rider: {
            id: string;
            name: string;
            phone: string | null;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        restaurantId: string;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.OrderStatus;
        orderType: import(".prisma/client").$Enums.OrderType;
        tableId: string | null;
        discountAmount: Prisma.Decimal;
        paymentMethod: import(".prisma/client").$Enums.PaymentMethod;
        customerName: string | null;
        customerPhone: string | null;
        deliveryAddress: string | null;
        kitchenNotes: string | null;
        offlineClientUuid: string | null;
        riderId: string | null;
        orderNumber: string;
        waiterId: string | null;
        subtotal: Prisma.Decimal;
        vatAmount: Prisma.Decimal;
        deliveryFee: Prisma.Decimal;
        platformCommission: Prisma.Decimal;
        totalAmount: Prisma.Decimal;
        paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
        deliveryOtp: string | null;
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, Prisma.PrismaClientOptions>;
    findTableById(restaurantId: string, id: string): Prisma.Prisma__TableClient<{
        id: string;
        createdAt: Date;
        restaurantId: string;
        qrToken: string;
        tableNumber: string;
        floorName: string;
        capacity: number;
        status: import(".prisma/client").$Enums.TableStatus;
    } | null, null, import("@prisma/client/runtime/library").DefaultArgs, Prisma.PrismaClientOptions>;
    findMenuItemsByIds(restaurantId: string, ids: string[]): Prisma.PrismaPromise<{
        id: string;
        name: string;
        createdAt: Date;
        restaurantId: string;
        updatedAt: Date;
        description: string | null;
        price: Prisma.Decimal;
        costPrice: Prisma.Decimal;
        imageUrl: string | null;
        isVeg: boolean;
        isAvailable: boolean;
        prepTimeMins: number;
        variants: Prisma.JsonValue;
        addons: Prisma.JsonValue;
        categoryId: string;
    }[]>;
    findOrderItem(orderId: string, itemId: string): Prisma.Prisma__OrderItemClient<{
        id: string;
        orderId: string;
        menuItemId: string;
        quantity: number;
        selectedVariant: Prisma.JsonValue | null;
        selectedAddons: Prisma.JsonValue;
        specialNotes: string | null;
        itemNameSnapshot: string;
        unitPrice: Prisma.Decimal;
        costSnapshot: Prisma.Decimal;
        isPrepared: boolean;
    } | null, null, import("@prisma/client/runtime/library").DefaultArgs, Prisma.PrismaClientOptions>;
    findRiderById(restaurantId: string, riderId: string): Prisma.Prisma__UserClient<{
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
    } | null, null, import("@prisma/client/runtime/library").DefaultArgs, Prisma.PrismaClientOptions>;
    createPosOrder(params: {
        orderNumber: string;
        offlineClientUuid?: string;
        restaurantId: string;
        tableId: string | null;
        waiterId: string | null;
        orderType: OrderType;
        subtotal: number;
        discountAmount: number;
        vatAmount: number;
        deliveryFee: number;
        totalAmount: number;
        paymentMethod: PaymentMethod;
        customerName?: string;
        customerPhone?: string;
        deliveryAddress?: string;
        deliveryOtp: string | null;
        kitchenNotes?: string;
        createdAt?: Date;
        lines: ComputedOrderLine[];
    }): Promise<{
        order: {
            table: {
                id: string;
                createdAt: Date;
                restaurantId: string;
                qrToken: string;
                tableNumber: string;
                floorName: string;
                capacity: number;
                status: import(".prisma/client").$Enums.TableStatus;
            } | null;
            items: ({
                menuItem: {
                    prepTimeMins: number;
                };
            } & {
                id: string;
                orderId: string;
                menuItemId: string;
                quantity: number;
                selectedVariant: Prisma.JsonValue | null;
                selectedAddons: Prisma.JsonValue;
                specialNotes: string | null;
                itemNameSnapshot: string;
                unitPrice: Prisma.Decimal;
                costSnapshot: Prisma.Decimal;
                isPrepared: boolean;
            })[];
            waiter: {
                id: string;
                name: string;
            } | null;
            rider: {
                id: string;
                name: string;
                phone: string | null;
            } | null;
        } & {
            id: string;
            createdAt: Date;
            restaurantId: string;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.OrderStatus;
            orderType: import(".prisma/client").$Enums.OrderType;
            tableId: string | null;
            discountAmount: Prisma.Decimal;
            paymentMethod: import(".prisma/client").$Enums.PaymentMethod;
            customerName: string | null;
            customerPhone: string | null;
            deliveryAddress: string | null;
            kitchenNotes: string | null;
            offlineClientUuid: string | null;
            riderId: string | null;
            orderNumber: string;
            waiterId: string | null;
            subtotal: Prisma.Decimal;
            vatAmount: Prisma.Decimal;
            deliveryFee: Prisma.Decimal;
            platformCommission: Prisma.Decimal;
            totalAmount: Prisma.Decimal;
            paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
            deliveryOtp: string | null;
        };
        updatedTable: any;
    }>;
    appendItemsToOrder(params: {
        orderId: string;
        subtotal: number;
        discountAmount: number;
        vatAmount: number;
        totalAmount: number;
        kitchenNotes?: string;
        lines: ComputedOrderLine[];
    }): Promise<{
        table: {
            id: string;
            createdAt: Date;
            restaurantId: string;
            qrToken: string;
            tableNumber: string;
            floorName: string;
            capacity: number;
            status: import(".prisma/client").$Enums.TableStatus;
        } | null;
        items: ({
            menuItem: {
                prepTimeMins: number;
            };
        } & {
            id: string;
            orderId: string;
            menuItemId: string;
            quantity: number;
            selectedVariant: Prisma.JsonValue | null;
            selectedAddons: Prisma.JsonValue;
            specialNotes: string | null;
            itemNameSnapshot: string;
            unitPrice: Prisma.Decimal;
            costSnapshot: Prisma.Decimal;
            isPrepared: boolean;
        })[];
        waiter: {
            id: string;
            name: string;
        } | null;
        rider: {
            id: string;
            name: string;
            phone: string | null;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        restaurantId: string;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.OrderStatus;
        orderType: import(".prisma/client").$Enums.OrderType;
        tableId: string | null;
        discountAmount: Prisma.Decimal;
        paymentMethod: import(".prisma/client").$Enums.PaymentMethod;
        customerName: string | null;
        customerPhone: string | null;
        deliveryAddress: string | null;
        kitchenNotes: string | null;
        offlineClientUuid: string | null;
        riderId: string | null;
        orderNumber: string;
        waiterId: string | null;
        subtotal: Prisma.Decimal;
        vatAmount: Prisma.Decimal;
        deliveryFee: Prisma.Decimal;
        platformCommission: Prisma.Decimal;
        totalAmount: Prisma.Decimal;
        paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
        deliveryOtp: string | null;
    }>;
    updateOrderStatus(id: string, status: OrderStatus): Prisma.Prisma__OrderClient<{
        table: {
            id: string;
            createdAt: Date;
            restaurantId: string;
            qrToken: string;
            tableNumber: string;
            floorName: string;
            capacity: number;
            status: import(".prisma/client").$Enums.TableStatus;
        } | null;
        items: ({
            menuItem: {
                prepTimeMins: number;
            };
        } & {
            id: string;
            orderId: string;
            menuItemId: string;
            quantity: number;
            selectedVariant: Prisma.JsonValue | null;
            selectedAddons: Prisma.JsonValue;
            specialNotes: string | null;
            itemNameSnapshot: string;
            unitPrice: Prisma.Decimal;
            costSnapshot: Prisma.Decimal;
            isPrepared: boolean;
        })[];
        waiter: {
            id: string;
            name: string;
        } | null;
        rider: {
            id: string;
            name: string;
            phone: string | null;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        restaurantId: string;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.OrderStatus;
        orderType: import(".prisma/client").$Enums.OrderType;
        tableId: string | null;
        discountAmount: Prisma.Decimal;
        paymentMethod: import(".prisma/client").$Enums.PaymentMethod;
        customerName: string | null;
        customerPhone: string | null;
        deliveryAddress: string | null;
        kitchenNotes: string | null;
        offlineClientUuid: string | null;
        riderId: string | null;
        orderNumber: string;
        waiterId: string | null;
        subtotal: Prisma.Decimal;
        vatAmount: Prisma.Decimal;
        deliveryFee: Prisma.Decimal;
        platformCommission: Prisma.Decimal;
        totalAmount: Prisma.Decimal;
        paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
        deliveryOtp: string | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, Prisma.PrismaClientOptions>;
    toggleOrderItemPrepared(orderId: string, itemId: string, isPrepared: boolean): Promise<({
        table: {
            id: string;
            createdAt: Date;
            restaurantId: string;
            qrToken: string;
            tableNumber: string;
            floorName: string;
            capacity: number;
            status: import(".prisma/client").$Enums.TableStatus;
        } | null;
        items: ({
            menuItem: {
                prepTimeMins: number;
            };
        } & {
            id: string;
            orderId: string;
            menuItemId: string;
            quantity: number;
            selectedVariant: Prisma.JsonValue | null;
            selectedAddons: Prisma.JsonValue;
            specialNotes: string | null;
            itemNameSnapshot: string;
            unitPrice: Prisma.Decimal;
            costSnapshot: Prisma.Decimal;
            isPrepared: boolean;
        })[];
        waiter: {
            id: string;
            name: string;
        } | null;
        rider: {
            id: string;
            name: string;
            phone: string | null;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        restaurantId: string;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.OrderStatus;
        orderType: import(".prisma/client").$Enums.OrderType;
        tableId: string | null;
        discountAmount: Prisma.Decimal;
        paymentMethod: import(".prisma/client").$Enums.PaymentMethod;
        customerName: string | null;
        customerPhone: string | null;
        deliveryAddress: string | null;
        kitchenNotes: string | null;
        offlineClientUuid: string | null;
        riderId: string | null;
        orderNumber: string;
        waiterId: string | null;
        subtotal: Prisma.Decimal;
        vatAmount: Prisma.Decimal;
        deliveryFee: Prisma.Decimal;
        platformCommission: Prisma.Decimal;
        totalAmount: Prisma.Decimal;
        paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
        deliveryOtp: string | null;
    }) | null>;
    assignRider(orderId: string, riderId: string): Prisma.Prisma__OrderClient<{
        table: {
            id: string;
            createdAt: Date;
            restaurantId: string;
            qrToken: string;
            tableNumber: string;
            floorName: string;
            capacity: number;
            status: import(".prisma/client").$Enums.TableStatus;
        } | null;
        items: ({
            menuItem: {
                prepTimeMins: number;
            };
        } & {
            id: string;
            orderId: string;
            menuItemId: string;
            quantity: number;
            selectedVariant: Prisma.JsonValue | null;
            selectedAddons: Prisma.JsonValue;
            specialNotes: string | null;
            itemNameSnapshot: string;
            unitPrice: Prisma.Decimal;
            costSnapshot: Prisma.Decimal;
            isPrepared: boolean;
        })[];
        waiter: {
            id: string;
            name: string;
        } | null;
        rider: {
            id: string;
            name: string;
            phone: string | null;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        restaurantId: string;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.OrderStatus;
        orderType: import(".prisma/client").$Enums.OrderType;
        tableId: string | null;
        discountAmount: Prisma.Decimal;
        paymentMethod: import(".prisma/client").$Enums.PaymentMethod;
        customerName: string | null;
        customerPhone: string | null;
        deliveryAddress: string | null;
        kitchenNotes: string | null;
        offlineClientUuid: string | null;
        riderId: string | null;
        orderNumber: string;
        waiterId: string | null;
        subtotal: Prisma.Decimal;
        vatAmount: Prisma.Decimal;
        deliveryFee: Prisma.Decimal;
        platformCommission: Prisma.Decimal;
        totalAmount: Prisma.Decimal;
        paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
        deliveryOtp: string | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, Prisma.PrismaClientOptions>;
    completeDeliveryWithCash(params: {
        orderId: string;
        restaurantId: string;
        totalAmount: number;
        alreadyPaid: boolean;
    }): Promise<{
        table: {
            id: string;
            createdAt: Date;
            restaurantId: string;
            qrToken: string;
            tableNumber: string;
            floorName: string;
            capacity: number;
            status: import(".prisma/client").$Enums.TableStatus;
        } | null;
        items: ({
            menuItem: {
                prepTimeMins: number;
            };
        } & {
            id: string;
            orderId: string;
            menuItemId: string;
            quantity: number;
            selectedVariant: Prisma.JsonValue | null;
            selectedAddons: Prisma.JsonValue;
            specialNotes: string | null;
            itemNameSnapshot: string;
            unitPrice: Prisma.Decimal;
            costSnapshot: Prisma.Decimal;
            isPrepared: boolean;
        })[];
        waiter: {
            id: string;
            name: string;
        } | null;
        rider: {
            id: string;
            name: string;
            phone: string | null;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        restaurantId: string;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.OrderStatus;
        orderType: import(".prisma/client").$Enums.OrderType;
        tableId: string | null;
        discountAmount: Prisma.Decimal;
        paymentMethod: import(".prisma/client").$Enums.PaymentMethod;
        customerName: string | null;
        customerPhone: string | null;
        deliveryAddress: string | null;
        kitchenNotes: string | null;
        offlineClientUuid: string | null;
        riderId: string | null;
        orderNumber: string;
        waiterId: string | null;
        subtotal: Prisma.Decimal;
        vatAmount: Prisma.Decimal;
        deliveryFee: Prisma.Decimal;
        platformCommission: Prisma.Decimal;
        totalAmount: Prisma.Decimal;
        paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
        deliveryOtp: string | null;
    }>;
    settleCashOrder(params: {
        orderId: string;
        restaurantId: string;
        tableId: string | null;
        discountAmount: number;
        vatAmount: number;
        totalAmount: number;
        amountTendered: number;
    }): Promise<{
        order: {
            table: {
                id: string;
                createdAt: Date;
                restaurantId: string;
                qrToken: string;
                tableNumber: string;
                floorName: string;
                capacity: number;
                status: import(".prisma/client").$Enums.TableStatus;
            } | null;
            items: ({
                menuItem: {
                    prepTimeMins: number;
                };
            } & {
                id: string;
                orderId: string;
                menuItemId: string;
                quantity: number;
                selectedVariant: Prisma.JsonValue | null;
                selectedAddons: Prisma.JsonValue;
                specialNotes: string | null;
                itemNameSnapshot: string;
                unitPrice: Prisma.Decimal;
                costSnapshot: Prisma.Decimal;
                isPrepared: boolean;
            })[];
            waiter: {
                id: string;
                name: string;
            } | null;
            rider: {
                id: string;
                name: string;
                phone: string | null;
            } | null;
        } & {
            id: string;
            createdAt: Date;
            restaurantId: string;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.OrderStatus;
            orderType: import(".prisma/client").$Enums.OrderType;
            tableId: string | null;
            discountAmount: Prisma.Decimal;
            paymentMethod: import(".prisma/client").$Enums.PaymentMethod;
            customerName: string | null;
            customerPhone: string | null;
            deliveryAddress: string | null;
            kitchenNotes: string | null;
            offlineClientUuid: string | null;
            riderId: string | null;
            orderNumber: string;
            waiterId: string | null;
            subtotal: Prisma.Decimal;
            vatAmount: Prisma.Decimal;
            deliveryFee: Prisma.Decimal;
            platformCommission: Prisma.Decimal;
            totalAmount: Prisma.Decimal;
            paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
            deliveryOtp: string | null;
        };
        updatedTable: any;
    }>;
    updateTableStatus(tableId: string, status: TableStatus): Prisma.Prisma__TableClient<{
        id: string;
        createdAt: Date;
        restaurantId: string;
        qrToken: string;
        tableNumber: string;
        floorName: string;
        capacity: number;
        status: import(".prisma/client").$Enums.TableStatus;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, Prisma.PrismaClientOptions>;
}

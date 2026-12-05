import { OrderStatus, Role, TableStatus } from '@prisma/client';
import { EventsGateway } from '../realtime/events.gateway';
import { CreatePosOrderDto, OfflineSyncDto, SettleCashDto } from './dto/operations.dto';
import { OperationsRepository } from './operations.repository';
export declare class OperationsService {
    private readonly opsRepo;
    private readonly eventsGateway;
    constructor(opsRepo: OperationsRepository, eventsGateway: EventsGateway);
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
    listMenu(restaurantId: string): import(".prisma/client").Prisma.PrismaPromise<({
        menuItems: {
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
        }[];
    } & {
        id: string;
        name: string;
        createdAt: Date;
        restaurantId: string;
        isActive: boolean;
        sortOrder: number;
    })[]>;
    listRiders(restaurantId: string): import(".prisma/client").Prisma.PrismaPromise<{
        id: string;
        name: string;
        phone: string | null;
    }[]>;
    getActiveOrders(restaurantId: string): import(".prisma/client").Prisma.PrismaPromise<({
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
            selectedVariant: import("@prisma/client/runtime/library").JsonValue | null;
            selectedAddons: import("@prisma/client/runtime/library").JsonValue;
            specialNotes: string | null;
            itemNameSnapshot: string;
            unitPrice: import("@prisma/client/runtime/library").Decimal;
            costSnapshot: import("@prisma/client/runtime/library").Decimal;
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
    })[]>;
    getOrderHistory(restaurantId: string, query: {
        date?: string;
        status?: OrderStatus;
        page?: number;
        limit?: number;
    }): Promise<{
        data: ({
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
                selectedVariant: import("@prisma/client/runtime/library").JsonValue | null;
                selectedAddons: import("@prisma/client/runtime/library").JsonValue;
                specialNotes: string | null;
                itemNameSnapshot: string;
                unitPrice: import("@prisma/client/runtime/library").Decimal;
                costSnapshot: import("@prisma/client/runtime/library").Decimal;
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
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    createOrAppendPosOrder(restaurantId: string, user: {
        userId: string;
        role: Role;
    }, dto: CreatePosOrderDto): Promise<{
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
            selectedVariant: import("@prisma/client/runtime/library").JsonValue | null;
            selectedAddons: import("@prisma/client/runtime/library").JsonValue;
            specialNotes: string | null;
            itemNameSnapshot: string;
            unitPrice: import("@prisma/client/runtime/library").Decimal;
            costSnapshot: import("@prisma/client/runtime/library").Decimal;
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
    }>;
    syncOfflineOrders(restaurantId: string, user: {
        userId: string;
        role: Role;
    }, dto: OfflineSyncDto): Promise<{
        offlineClientUuid: string;
        status: "SYNCED" | "DUPLICATE_SKIPPED" | "FAILED";
        orderId?: string;
        error?: string;
    }[]>;
    updateOrderStatus(restaurantId: string, orderId: string, nextStatus: OrderStatus): Promise<{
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
            selectedVariant: import("@prisma/client/runtime/library").JsonValue | null;
            selectedAddons: import("@prisma/client/runtime/library").JsonValue;
            specialNotes: string | null;
            itemNameSnapshot: string;
            unitPrice: import("@prisma/client/runtime/library").Decimal;
            costSnapshot: import("@prisma/client/runtime/library").Decimal;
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
    }>;
    toggleItemPrepared(restaurantId: string, orderId: string, itemId: string): Promise<({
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
            selectedVariant: import("@prisma/client/runtime/library").JsonValue | null;
            selectedAddons: import("@prisma/client/runtime/library").JsonValue;
            specialNotes: string | null;
            itemNameSnapshot: string;
            unitPrice: import("@prisma/client/runtime/library").Decimal;
            costSnapshot: import("@prisma/client/runtime/library").Decimal;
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
    }) | null>;
    assignRider(restaurantId: string, orderId: string, riderId: string): Promise<{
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
            selectedVariant: import("@prisma/client/runtime/library").JsonValue | null;
            selectedAddons: import("@prisma/client/runtime/library").JsonValue;
            specialNotes: string | null;
            itemNameSnapshot: string;
            unitPrice: import("@prisma/client/runtime/library").Decimal;
            costSnapshot: import("@prisma/client/runtime/library").Decimal;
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
    }>;
    verifyDelivery(restaurantId: string, orderId: string, otp: string): Promise<{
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
            selectedVariant: import("@prisma/client/runtime/library").JsonValue | null;
            selectedAddons: import("@prisma/client/runtime/library").JsonValue;
            specialNotes: string | null;
            itemNameSnapshot: string;
            unitPrice: import("@prisma/client/runtime/library").Decimal;
            costSnapshot: import("@prisma/client/runtime/library").Decimal;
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
    }>;
    settleCash(restaurantId: string, orderId: string, dto: SettleCashDto): Promise<{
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
                selectedVariant: import("@prisma/client/runtime/library").JsonValue | null;
                selectedAddons: import("@prisma/client/runtime/library").JsonValue;
                specialNotes: string | null;
                itemNameSnapshot: string;
                unitPrice: import("@prisma/client/runtime/library").Decimal;
                costSnapshot: import("@prisma/client/runtime/library").Decimal;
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
        };
        changeDue: number;
    }>;
    updateTableStatus(restaurantId: string, tableId: string, status: TableStatus): Promise<{
        id: string;
        createdAt: Date;
        restaurantId: string;
        qrToken: string;
        tableNumber: string;
        floorName: string;
        capacity: number;
        status: import(".prisma/client").$Enums.TableStatus;
    }>;
}

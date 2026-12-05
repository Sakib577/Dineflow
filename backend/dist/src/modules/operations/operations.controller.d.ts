import { OrderStatus } from '@prisma/client';
import { JwtUserPayload } from '../../common/decorators/current-user.decorator';
import { AssignRiderDto, CreatePosOrderDto, OfflineSyncDto, SettleCashDto, UpdateOperationalTableStatusDto, UpdateOrderStatusDto, VerifyDeliveryDto } from './dto/operations.dto';
import { OperationsService } from './operations.service';
export declare class OperationsController {
    private readonly opsService;
    constructor(opsService: OperationsService);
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
    getOrderHistory(restaurantId: string, date?: string, status?: OrderStatus, page?: string, limit?: string): Promise<{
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
    createPosOrder(restaurantId: string, user: JwtUserPayload, dto: CreatePosOrderDto): Promise<{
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
    syncOfflineOrders(restaurantId: string, user: JwtUserPayload, dto: OfflineSyncDto): Promise<{
        offlineClientUuid: string;
        status: "SYNCED" | "DUPLICATE_SKIPPED" | "FAILED";
        orderId?: string;
        error?: string;
    }[]>;
    updateOrderStatus(restaurantId: string, id: string, dto: UpdateOrderStatusDto): Promise<{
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
    toggleItemPrepared(restaurantId: string, id: string, itemId: string): Promise<({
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
    assignRider(restaurantId: string, id: string, dto: AssignRiderDto): Promise<{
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
    verifyDelivery(restaurantId: string, id: string, dto: VerifyDeliveryDto): Promise<{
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
    settleCash(restaurantId: string, id: string, dto: SettleCashDto): Promise<{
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
    updateTableStatus(restaurantId: string, id: string, dto: UpdateOperationalTableStatusDto): Promise<{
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

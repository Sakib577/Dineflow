import { EventsGateway } from '../realtime/events.gateway';
import { CreatePublicOrderDto } from './dto/public-menu.dto';
import { PublicMenuRepository } from './public-menu.repository';
export declare class PublicMenuService {
    private readonly publicRepo;
    private readonly eventsGateway;
    constructor(publicRepo: PublicMenuRepository, eventsGateway: EventsGateway);
    listPlans(): import(".prisma/client").Prisma.PrismaPromise<{
        id: string;
        tier: import(".prisma/client").$Enums.SubscriptionTier;
        name: string;
        monthlyPrice: import("@prisma/client/runtime/library").Decimal;
        maxTables: number;
        maxStaff: number;
        commissionRate: import("@prisma/client/runtime/library").Decimal;
        features: import("@prisma/client/runtime/library").JsonValue;
        createdAt: Date;
    }[]>;
    getPublicMenu(slug: string, tableToken?: string): Promise<{
        restaurant: {
            id: string;
            name: string;
            slug: string;
            description: string | null;
            logoUrl: string | null;
            address: string;
            phone: string;
            currencySymbol: string;
            vatPercentage: number;
            defaultDeliveryFee: number;
        };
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
        categories: ({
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
        })[];
    }>;
    createPublicOrder(slug: string, dto: CreatePublicOrderDto): Promise<{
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
    trackOrder(orderId: string): Promise<{
        id: string;
        orderNumber: string;
        orderType: import(".prisma/client").$Enums.OrderType;
        status: import(".prisma/client").$Enums.OrderStatus;
        paymentMethod: import(".prisma/client").$Enums.PaymentMethod;
        paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
        subtotal: number;
        discountAmount: number;
        vatAmount: number;
        deliveryFee: number;
        totalAmount: number;
        deliveryOtp: string | null;
        estimatedPrepMins: number;
        createdAt: Date;
        restaurant: {
            id: string;
            name: string;
            phone: string;
            slug: string;
            currencySymbol: string;
        };
        table: {
            tableNumber: string;
            floorName: string;
        } | null;
        items: {
            id: string;
            itemNameSnapshot: string;
            quantity: number;
            unitPrice: number;
            selectedVariant: import("@prisma/client/runtime/library").JsonValue;
            selectedAddons: import("@prisma/client/runtime/library").JsonValue;
            isPrepared: boolean;
        }[];
    }>;
}

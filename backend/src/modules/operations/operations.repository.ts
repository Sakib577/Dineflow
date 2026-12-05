import { Injectable } from '@nestjs/common';
import {
  OrderStatus,
  OrderType,
  PaymentMethod,
  PaymentStatus,
  Prisma,
  Role,
  TableStatus,
  TransactionType,
} from '@prisma/client';
import { ComputedOrderLine } from '../../common/utils/order-calculator.util';
import { PrismaService } from '../../prisma/prisma.service';

const ORDER_INCLUDE = {
  items: {
    include: {
      menuItem: { select: { prepTimeMins: true } },
    },
  },
  table: true,
  waiter: { select: { id: true, name: true } },
  rider: { select: { id: true, name: true, phone: true } },
} as const;

@Injectable()
export class OperationsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findRestaurant(restaurantId: string) {
    return this.prisma.restaurant.findUnique({
      where: { id: restaurantId },
      include: { plan: true },
    });
  }

  findTables(restaurantId: string) {
    return this.prisma.table.findMany({
      where: { restaurantId },
      orderBy: { tableNumber: 'asc' },
    });
  }

  findCategoriesWithMenu(restaurantId: string) {
    return this.prisma.category.findMany({
      where: { restaurantId, isActive: true },
      orderBy: { sortOrder: 'asc' },
      include: {
        menuItems: { orderBy: { name: 'asc' } },
      },
    });
  }

  findRiders(restaurantId: string) {
    return this.prisma.user.findMany({
      where: { restaurantId, role: Role.RIDER, isActive: true },
      select: { id: true, name: true, phone: true },
    });
  }

  findActiveOrders(restaurantId: string) {
    return this.prisma.order.findMany({
      where: {
        restaurantId,
        status: { notIn: [OrderStatus.COMPLETED, OrderStatus.CANCELLED] },
      },
      orderBy: { createdAt: 'asc' },
      include: ORDER_INCLUDE,
    });
  }

  async findOrderHistory(
    restaurantId: string,
    params: { date?: string; status?: OrderStatus; page: number; limit: number },
  ) {
    const skip = (params.page - 1) * params.limit;
    const where: Prisma.OrderWhereInput = {
      restaurantId,
      ...(params.status ? { status: params.status } : {}),
      ...(params.date
        ? {
            createdAt: {
              gte: new Date(`${params.date.slice(0, 10)}T00:00:00.000Z`),
              lte: new Date(`${params.date.slice(0, 10)}T23:59:59.999Z`),
            },
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        skip,
        take: params.limit,
        orderBy: { createdAt: 'desc' },
        include: ORDER_INCLUDE,
      }),
      this.prisma.order.count({ where }),
    ]);

    return { items, total };
  }

  findOrderById(restaurantId: string, id: string) {
    return this.prisma.order.findFirst({
      where: { id, restaurantId },
      include: ORDER_INCLUDE,
    });
  }

  findOpenDineInOrderByTable(restaurantId: string, tableId: string) {
    return this.prisma.order.findFirst({
      where: {
        restaurantId,
        tableId,
        orderType: OrderType.DINE_IN,
        status: { notIn: [OrderStatus.COMPLETED, OrderStatus.CANCELLED] },
      },
      include: ORDER_INCLUDE,
    });
  }

  findOrderByOfflineUuid(offlineClientUuid: string) {
    return this.prisma.order.findUnique({
      where: { offlineClientUuid },
      include: ORDER_INCLUDE,
    });
  }

  findTableById(restaurantId: string, id: string) {
    return this.prisma.table.findFirst({ where: { id, restaurantId } });
  }

  findMenuItemsByIds(restaurantId: string, ids: string[]) {
    return this.prisma.menuItem.findMany({
      where: { restaurantId, id: { in: ids } },
    });
  }

  findOrderItem(orderId: string, itemId: string) {
    return this.prisma.orderItem.findFirst({
      where: { id: itemId, orderId },
    });
  }

  findRiderById(restaurantId: string, riderId: string) {
    return this.prisma.user.findFirst({
      where: { id: riderId, restaurantId, role: Role.RIDER, isActive: true },
    });
  }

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
  }) {
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          orderNumber: params.orderNumber,
          offlineClientUuid: params.offlineClientUuid,
          restaurantId: params.restaurantId,
          tableId: params.tableId,
          waiterId: params.waiterId,
          orderType: params.orderType,
          subtotal: params.subtotal,
          discountAmount: params.discountAmount,
          vatAmount: params.vatAmount,
          deliveryFee: params.deliveryFee,
          totalAmount: params.totalAmount,
          paymentMethod: params.paymentMethod,
          customerName: params.customerName,
          customerPhone: params.customerPhone,
          deliveryAddress: params.deliveryAddress,
          deliveryOtp: params.deliveryOtp,
          kitchenNotes: params.kitchenNotes,
          ...(params.createdAt ? { createdAt: params.createdAt } : {}),
          items: {
            create: params.lines.map((line) => ({
              menuItemId: line.menuItemId,
              itemNameSnapshot: line.itemNameSnapshot,
              quantity: line.quantity,
              unitPrice: line.unitPrice,
              costSnapshot: line.costSnapshot,
              selectedVariant: line.selectedVariant ?? undefined,
              selectedAddons: line.selectedAddons,
              specialNotes: line.specialNotes,
            })),
          },
        },
        include: ORDER_INCLUDE,
      });

      let updatedTable: any = null;
      if (params.tableId && params.orderType === OrderType.DINE_IN) {
        updatedTable = await tx.table.update({
          where: { id: params.tableId },
          data: { status: TableStatus.OCCUPIED },
        });
      }

      return { order, updatedTable };
    });
  }

  appendItemsToOrder(params: {
    orderId: string;
    subtotal: number;
    discountAmount: number;
    vatAmount: number;
    totalAmount: number;
    kitchenNotes?: string;
    lines: ComputedOrderLine[];
  }) {
    return this.prisma.$transaction(async (tx) => {
      await tx.orderItem.createMany({
        data: params.lines.map((line) => ({
          orderId: params.orderId,
          menuItemId: line.menuItemId,
          itemNameSnapshot: line.itemNameSnapshot,
          quantity: line.quantity,
          unitPrice: line.unitPrice,
          costSnapshot: line.costSnapshot,
          selectedVariant: line.selectedVariant ?? undefined,
          selectedAddons: line.selectedAddons,
          specialNotes: line.specialNotes,
        })),
      });

      return tx.order.update({
        where: { id: params.orderId },
        data: {
          subtotal: params.subtotal,
          discountAmount: params.discountAmount,
          vatAmount: params.vatAmount,
          totalAmount: params.totalAmount,
          ...(params.kitchenNotes ? { kitchenNotes: params.kitchenNotes } : {}),
          status: OrderStatus.PENDING,
        },
        include: ORDER_INCLUDE,
      });
    });
  }

  updateOrderStatus(id: string, status: OrderStatus) {
    return this.prisma.order.update({
      where: { id },
      data: { status },
      include: ORDER_INCLUDE,
    });
  }

  async toggleOrderItemPrepared(
    orderId: string,
    itemId: string,
    isPrepared: boolean,
  ) {
    await this.prisma.orderItem.update({
      where: { id: itemId },
      data: { isPrepared },
    });
    return this.prisma.order.findUnique({
      where: { id: orderId },
      include: ORDER_INCLUDE,
    });
  }

  assignRider(orderId: string, riderId: string) {
    return this.prisma.order.update({
      where: { id: orderId },
      data: {
        riderId,
        status: OrderStatus.OUT_FOR_DELIVERY,
      },
      include: ORDER_INCLUDE,
    });
  }

  completeDeliveryWithCash(params: {
    orderId: string;
    restaurantId: string;
    totalAmount: number;
    alreadyPaid: boolean;
  }) {
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.update({
        where: { id: params.orderId },
        data: {
          status: OrderStatus.COMPLETED,
          paymentStatus: PaymentStatus.PAID,
        },
        include: ORDER_INCLUDE,
      });

      if (!params.alreadyPaid) {
        await tx.paymentTransaction.create({
          data: {
            restaurantId: params.restaurantId,
            orderId: params.orderId,
            type: TransactionType.ORDER_PAYMENT,
            gateway: 'CASH_COD',
            gatewayTrxId: `COD-${params.orderId}-${Date.now()}`,
            grossAmount: params.totalAmount,
            platformFee: 0,
            netRestaurantAmount: params.totalAmount,
            status: PaymentStatus.PAID,
          },
        });
      }

      return order;
    });
  }

  settleCashOrder(params: {
    orderId: string;
    restaurantId: string;
    tableId: string | null;
    discountAmount: number;
    vatAmount: number;
    totalAmount: number;
    amountTendered: number;
  }) {
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.update({
        where: { id: params.orderId },
        data: {
          discountAmount: params.discountAmount,
          vatAmount: params.vatAmount,
          totalAmount: params.totalAmount,
          paymentMethod: PaymentMethod.CASH,
          paymentStatus: PaymentStatus.PAID,
          status: OrderStatus.COMPLETED,
        },
        include: ORDER_INCLUDE,
      });

      await tx.paymentTransaction.create({
        data: {
          restaurantId: params.restaurantId,
          orderId: params.orderId,
          type: TransactionType.ORDER_PAYMENT,
          gateway: 'CASH',
          gatewayTrxId: `CASH-${params.orderId}-${Date.now()}`,
          grossAmount: params.totalAmount,
          platformFee: 0,
          netRestaurantAmount: params.totalAmount,
          status: PaymentStatus.PAID,
          rawGatewayResponse: { amountTendered: params.amountTendered },
        },
      });

      let updatedTable: any = null;
      if (params.tableId) {
        updatedTable = await tx.table.update({
          where: { id: params.tableId },
          data: { status: TableStatus.AVAILABLE },
        });
      }

      return { order, updatedTable };
    });
  }

  updateTableStatus(tableId: string, status: TableStatus) {
    return this.prisma.table.update({
      where: { id: tableId },
      data: { status },
    });
  }
}

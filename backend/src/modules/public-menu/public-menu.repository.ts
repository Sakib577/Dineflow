import { Injectable } from '@nestjs/common';
import { OrderType, PaymentMethod, TableStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { ComputedOrderLine } from '../../common/utils/order-calculator.util';

@Injectable()
export class PublicMenuRepository {
  constructor(private readonly prisma: PrismaService) {}

  findAllPlans() {
    return this.prisma.subscriptionPlan.findMany({
      orderBy: { monthlyPrice: 'asc' },
    });
  }

  findRestaurantBySlug(slug: string) {
    return this.prisma.restaurant.findUnique({
      where: { slug },
      include: { plan: true },
    });
  }

  findTableByQrToken(restaurantId: string, qrToken: string) {
    return this.prisma.table.findFirst({
      where: { restaurantId, qrToken },
    });
  }

  findActiveCategoriesWithItems(restaurantId: string) {
    return this.prisma.category.findMany({
      where: { restaurantId, isActive: true },
      orderBy: { sortOrder: 'asc' },
      include: {
        menuItems: {
          orderBy: { name: 'asc' },
        },
      },
    });
  }

  findMenuItemsByIds(restaurantId: string, ids: string[]) {
    return this.prisma.menuItem.findMany({
      where: { restaurantId, id: { in: ids } },
    });
  }

  async createPublicOrder(params: {
    orderNumber: string;
    restaurantId: string;
    tableId: string | null;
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
    lines: ComputedOrderLine[];
  }) {
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          orderNumber: params.orderNumber,
          restaurantId: params.restaurantId,
          tableId: params.tableId,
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
        include: {
          items: {
            include: {
              menuItem: { select: { prepTimeMins: true } },
            },
          },
          table: true,
        },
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

  findOrderForTracking(id: string) {
    return this.prisma.order.findUnique({
      where: { id },
      include: {
        restaurant: {
          select: {
            id: true,
            name: true,
            slug: true,
            phone: true,
            currencySymbol: true,
          },
        },
        table: { select: { tableNumber: true, floorName: true } },
        items: {
          include: {
            menuItem: { select: { prepTimeMins: true } },
          },
        },
      },
    });
  }
}

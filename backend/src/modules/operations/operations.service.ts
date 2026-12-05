import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  OrderStatus,
  OrderType,
  PaymentMethod,
  PaymentStatus,
  Role,
  TableStatus,
} from '@prisma/client';
import {
  computeOrderFinancials,
  roundCurrency,
} from '../../common/utils/order-calculator.util';
import { EventsGateway } from '../realtime/events.gateway';
import {
  CreatePosOrderDto,
  OfflineSyncDto,
  SettleCashDto,
} from './dto/operations.dto';
import { OperationsRepository } from './operations.repository';

const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  [OrderStatus.PENDING]: [OrderStatus.COOKING, OrderStatus.CANCELLED],
  [OrderStatus.COOKING]: [OrderStatus.READY, OrderStatus.CANCELLED],
  [OrderStatus.READY]: [
    OrderStatus.SERVED,
    OrderStatus.OUT_FOR_DELIVERY,
    OrderStatus.COMPLETED,
    OrderStatus.CANCELLED,
  ],
  [OrderStatus.SERVED]: [OrderStatus.COMPLETED, OrderStatus.CANCELLED],
  [OrderStatus.OUT_FOR_DELIVERY]: [OrderStatus.COMPLETED, OrderStatus.CANCELLED],
  [OrderStatus.COMPLETED]: [],
  [OrderStatus.CANCELLED]: [],
};

@Injectable()
export class OperationsService {
  constructor(
    private readonly opsRepo: OperationsRepository,
    private readonly eventsGateway: EventsGateway,
  ) {}

  listTables(restaurantId: string) {
    return this.opsRepo.findTables(restaurantId);
  }

  listMenu(restaurantId: string) {
    return this.opsRepo.findCategoriesWithMenu(restaurantId);
  }

  listRiders(restaurantId: string) {
    return this.opsRepo.findRiders(restaurantId);
  }

  getActiveOrders(restaurantId: string) {
    return this.opsRepo.findActiveOrders(restaurantId);
  }

  async getOrderHistory(
    restaurantId: string,
    query: { date?: string; status?: OrderStatus; page?: number; limit?: number },
  ) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const { items, total } = await this.opsRepo.findOrderHistory(restaurantId, {
      date: query.date,
      status: query.status,
      page,
      limit,
    });
    return {
      data: items,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async createOrAppendPosOrder(
    restaurantId: string,
    user: { userId: string; role: Role },
    dto: CreatePosOrderDto,
  ) {
    const restaurant = await this.opsRepo.findRestaurant(restaurantId);
    if (!restaurant) throw new NotFoundException('Restaurant not found');

    const menuIds = dto.items.map((i) => i.menuItemId);
    const menuItems = await this.opsRepo.findMenuItemsByIds(restaurantId, menuIds);
    const menuMap = new Map(menuItems.map((m) => [m.id, m]));

    // Check if appending to an existing open DINE_IN order
    let existingOrder = dto.existingOrderId
      ? await this.opsRepo.findOrderById(restaurantId, dto.existingOrderId)
      : null;

    if (!existingOrder && dto.orderType === OrderType.DINE_IN && dto.tableId) {
      existingOrder = await this.opsRepo.findOpenDineInOrderByTable(
        restaurantId,
        dto.tableId,
      );
    }

    if (existingOrder) {
      const newItemsCalc = computeOrderFinancials({
        items: dto.items,
        menuMap,
        orderType: existingOrder.orderType,
        vatPercentage: Number(restaurant.vatPercentage),
        defaultDeliveryFee: Number(restaurant.defaultDeliveryFee),
      });

      const combinedSubtotal = roundCurrency(
        Number(existingOrder.subtotal) + newItemsCalc.subtotal,
      );
      const discountAmount = roundCurrency(
        Math.min(
          dto.discountAmount ?? Number(existingOrder.discountAmount),
          combinedSubtotal,
        ),
      );
      const taxable = roundCurrency(combinedSubtotal - discountAmount);
      const vatAmount = roundCurrency(
        taxable * (Number(restaurant.vatPercentage) / 100),
      );
      const totalAmount = roundCurrency(
        taxable + vatAmount + Number(existingOrder.deliveryFee),
      );

      const updated = await this.opsRepo.appendItemsToOrder({
        orderId: existingOrder.id,
        subtotal: combinedSubtotal,
        discountAmount,
        vatAmount,
        totalAmount,
        kitchenNotes: dto.kitchenNotes,
        lines: newItemsCalc.lines,
      });

      this.eventsGateway.emitOrderUpdated(restaurantId, updated.id, updated);
      return updated;
    }

    if (dto.orderType === OrderType.DINE_IN && dto.tableId) {
      const table = await this.opsRepo.findTableById(restaurantId, dto.tableId);
      if (!table) throw new NotFoundException('Table not found');
    }

    const financials = computeOrderFinancials({
      items: dto.items,
      menuMap,
      orderType: dto.orderType,
      vatPercentage: Number(restaurant.vatPercentage),
      defaultDeliveryFee: Number(restaurant.defaultDeliveryFee),
      appliedDiscount: dto.discountAmount,
    });

    const orderNumber = `POS-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
    const deliveryOtp =
      dto.orderType === OrderType.DELIVERY
        ? String(Math.floor(1000 + Math.random() * 9000))
        : null;

    const { order, updatedTable } = await this.opsRepo.createPosOrder({
      orderNumber,
      restaurantId,
      tableId: dto.tableId ?? null,
      waiterId: user.role === Role.WAITER ? user.userId : null,
      orderType: dto.orderType,
      subtotal: financials.subtotal,
      discountAmount: financials.discountAmount,
      vatAmount: financials.vatAmount,
      deliveryFee: financials.deliveryFee,
      totalAmount: financials.totalAmount,
      paymentMethod: dto.paymentMethod ?? PaymentMethod.CASH,
      customerName: dto.customerName,
      customerPhone: dto.customerPhone,
      deliveryAddress: dto.deliveryAddress,
      deliveryOtp,
      kitchenNotes: dto.kitchenNotes,
      lines: financials.lines,
    });

    this.eventsGateway.emitOrderNew(restaurantId, order);
    if (updatedTable) {
      this.eventsGateway.emitTableUpdated(restaurantId, updatedTable);
    }
    return order;
  }

  async syncOfflineOrders(
    restaurantId: string,
    user: { userId: string; role: Role },
    dto: OfflineSyncDto,
  ) {
    const restaurant = await this.opsRepo.findRestaurant(restaurantId);
    if (!restaurant) throw new NotFoundException('Restaurant not found');

    const results: Array<{
      offlineClientUuid: string;
      status: 'SYNCED' | 'DUPLICATE_SKIPPED' | 'FAILED';
      orderId?: string;
      error?: string;
    }> = [];

    for (const offlineOrder of dto.orders) {
      try {
        const existing = await this.opsRepo.findOrderByOfflineUuid(
          offlineOrder.offlineClientUuid,
        );
        if (existing) {
          results.push({
            offlineClientUuid: offlineOrder.offlineClientUuid,
            status: 'DUPLICATE_SKIPPED',
            orderId: existing.id,
          });
          continue;
        }

        const menuIds = offlineOrder.items.map((i) => i.menuItemId);
        const menuItems = await this.opsRepo.findMenuItemsByIds(
          restaurantId,
          menuIds,
        );
        const menuMap = new Map(menuItems.map((m) => [m.id, m]));

        const financials = computeOrderFinancials({
          items: offlineOrder.items,
          menuMap,
          orderType: offlineOrder.orderType,
          vatPercentage: Number(restaurant.vatPercentage),
          defaultDeliveryFee: Number(restaurant.defaultDeliveryFee),
          appliedDiscount: offlineOrder.discountAmount,
        });

        const orderNumber = `OFF-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
        const { order, updatedTable } = await this.opsRepo.createPosOrder({
          orderNumber,
          offlineClientUuid: offlineOrder.offlineClientUuid,
          restaurantId,
          tableId: offlineOrder.tableId ?? null,
          waiterId: user.role === Role.WAITER ? user.userId : null,
          orderType: offlineOrder.orderType,
          subtotal: financials.subtotal,
          discountAmount: financials.discountAmount,
          vatAmount: financials.vatAmount,
          deliveryFee: financials.deliveryFee,
          totalAmount: financials.totalAmount,
          paymentMethod: offlineOrder.paymentMethod ?? PaymentMethod.CASH,
          customerName: offlineOrder.customerName,
          customerPhone: offlineOrder.customerPhone,
          deliveryAddress: offlineOrder.deliveryAddress,
          deliveryOtp: null,
          kitchenNotes: offlineOrder.kitchenNotes,
          createdAt: offlineOrder.createdAt
            ? new Date(offlineOrder.createdAt)
            : undefined,
          lines: financials.lines,
        });

        this.eventsGateway.emitOrderNew(restaurantId, order);
        if (updatedTable) {
          this.eventsGateway.emitTableUpdated(restaurantId, updatedTable);
        }

        results.push({
          offlineClientUuid: offlineOrder.offlineClientUuid,
          status: 'SYNCED',
          orderId: order.id,
        });
      } catch (err) {
        results.push({
          offlineClientUuid: offlineOrder.offlineClientUuid,
          status: 'FAILED',
          error: (err as Error).message,
        });
      }
    }

    return results;
  }

  async updateOrderStatus(
    restaurantId: string,
    orderId: string,
    nextStatus: OrderStatus,
  ) {
    const order = await this.opsRepo.findOrderById(restaurantId, orderId);
    if (!order) throw new NotFoundException('Order not found');

    const allowed = VALID_TRANSITIONS[order.status] ?? [];
    if (!allowed.includes(nextStatus)) {
      throw new BadRequestException(
        `Invalid status transition from ${order.status} to ${nextStatus}`,
      );
    }

    let targetStatus = nextStatus;
    if (
      nextStatus === OrderStatus.SERVED &&
      order.paymentStatus === PaymentStatus.PAID
    ) {
      targetStatus = OrderStatus.COMPLETED;
    }

    const updated = await this.opsRepo.updateOrderStatus(orderId, targetStatus);
    if (targetStatus === OrderStatus.COMPLETED && order.tableId) {
      const freedTable = await this.opsRepo.updateTableStatus(
        order.tableId,
        TableStatus.AVAILABLE,
      );
      this.eventsGateway.emitTableUpdated(restaurantId, freedTable);
    }
    this.eventsGateway.emitOrderUpdated(restaurantId, updated.id, updated);
    return updated;
  }

  async toggleItemPrepared(
    restaurantId: string,
    orderId: string,
    itemId: string,
  ) {
    const order = await this.opsRepo.findOrderById(restaurantId, orderId);
    if (!order) throw new NotFoundException('Order not found');

    const item = await this.opsRepo.findOrderItem(orderId, itemId);
    if (!item) throw new NotFoundException('Order item not found');

    const updated = await this.opsRepo.toggleOrderItemPrepared(
      orderId,
      itemId,
      !item.isPrepared,
    );
    this.eventsGateway.emitOrderUpdated(restaurantId, orderId, updated);
    return updated;
  }

  async assignRider(restaurantId: string, orderId: string, riderId: string) {
    const [order, rider] = await Promise.all([
      this.opsRepo.findOrderById(restaurantId, orderId),
      this.opsRepo.findRiderById(restaurantId, riderId),
    ]);

    if (!order) throw new NotFoundException('Order not found');
    if (!rider) throw new NotFoundException('Active rider not found');
    if (order.orderType !== OrderType.DELIVERY) {
      throw new BadRequestException('Riders can only be assigned to DELIVERY orders');
    }

    const updated = await this.opsRepo.assignRider(orderId, riderId);
    this.eventsGateway.emitOrderUpdated(restaurantId, updated.id, updated);
    return updated;
  }

  async verifyDelivery(restaurantId: string, orderId: string, otp: string) {
    const order = await this.opsRepo.findOrderById(restaurantId, orderId);
    if (!order) throw new NotFoundException('Order not found');
    if (order.orderType !== OrderType.DELIVERY) {
      throw new BadRequestException('Order is not a delivery order');
    }
    if (order.deliveryOtp !== otp) {
      throw new BadRequestException('Invalid delivery OTP');
    }

    const updated = await this.opsRepo.completeDeliveryWithCash({
      orderId,
      restaurantId,
      totalAmount: Number(order.totalAmount),
      alreadyPaid: order.paymentStatus === PaymentStatus.PAID,
    });

    this.eventsGateway.emitOrderUpdated(restaurantId, updated.id, updated);
    return updated;
  }

  async settleCash(restaurantId: string, orderId: string, dto: SettleCashDto) {
    const [restaurant, order] = await Promise.all([
      this.opsRepo.findRestaurant(restaurantId),
      this.opsRepo.findOrderById(restaurantId, orderId),
    ]);

    if (!restaurant) throw new NotFoundException('Restaurant not found');
    if (!order) throw new NotFoundException('Order not found');
    if (order.paymentStatus === PaymentStatus.PAID) {
      throw new BadRequestException('Order is already paid');
    }

    const subtotal = Number(order.subtotal);
    const discountAmount = roundCurrency(
      Math.min(dto.discountAmount ?? Number(order.discountAmount), subtotal),
    );
    const taxable = roundCurrency(subtotal - discountAmount);
    const vatAmount = roundCurrency(
      taxable * (Number(restaurant.vatPercentage) / 100),
    );
    const totalAmount = roundCurrency(
      taxable + vatAmount + Number(order.deliveryFee),
    );

    if (dto.amountTendered < totalAmount) {
      throw new BadRequestException(
        `Amount tendered (${dto.amountTendered}) is less than total (${totalAmount})`,
      );
    }

    const { order: settled, updatedTable } = await this.opsRepo.settleCashOrder({
      orderId,
      restaurantId,
      tableId: order.tableId,
      discountAmount,
      vatAmount,
      totalAmount,
      amountTendered: dto.amountTendered,
    });

    this.eventsGateway.emitOrderUpdated(restaurantId, settled.id, settled);
    if (updatedTable) {
      this.eventsGateway.emitTableUpdated(restaurantId, updatedTable);
    }

    return {
      order: settled,
      changeDue: roundCurrency(dto.amountTendered - totalAmount),
    };
  }

  async updateTableStatus(
    restaurantId: string,
    tableId: string,
    status: TableStatus,
  ) {
    const table = await this.opsRepo.findTableById(restaurantId, tableId);
    if (!table) throw new NotFoundException('Table not found');
    const updated = await this.opsRepo.updateTableStatus(tableId, status);
    this.eventsGateway.emitTableUpdated(restaurantId, updated);
    return updated;
  }
}

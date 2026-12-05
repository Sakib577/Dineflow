import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { OrderType } from '@prisma/client';
import { computeOrderFinancials } from '../../common/utils/order-calculator.util';
import { EventsGateway } from '../realtime/events.gateway';
import { CreatePublicOrderDto } from './dto/public-menu.dto';
import { PublicMenuRepository } from './public-menu.repository';

@Injectable()
export class PublicMenuService {
  constructor(
    private readonly publicRepo: PublicMenuRepository,
    private readonly eventsGateway: EventsGateway,
  ) {}

  listPlans() {
    return this.publicRepo.findAllPlans();
  }

  async getPublicMenu(slug: string, tableToken?: string) {
    const restaurant = await this.publicRepo.findRestaurantBySlug(slug);
    if (!restaurant || !restaurant.isActive) {
      throw new NotFoundException('Restaurant not found or inactive');
    }

    const [categories, table] = await Promise.all([
      this.publicRepo.findActiveCategoriesWithItems(restaurant.id),
      tableToken
        ? this.publicRepo.findTableByQrToken(restaurant.id, tableToken)
        : Promise.resolve(null),
    ]);

    return {
      restaurant: {
        id: restaurant.id,
        name: restaurant.name,
        slug: restaurant.slug,
        description: restaurant.description,
        logoUrl: restaurant.logoUrl,
        address: restaurant.address,
        phone: restaurant.phone,
        currencySymbol: restaurant.currencySymbol,
        vatPercentage: Number(restaurant.vatPercentage),
        defaultDeliveryFee: Number(restaurant.defaultDeliveryFee),
      },
      table,
      categories,
    };
  }

  async createPublicOrder(slug: string, dto: CreatePublicOrderDto) {
    const restaurant = await this.publicRepo.findRestaurantBySlug(slug);
    if (!restaurant || !restaurant.isActive) {
      throw new NotFoundException('Restaurant not found or inactive');
    }

    let tableId: string | null = null;
    if (dto.orderType === OrderType.DINE_IN) {
      if (!dto.tableToken) {
        throw new BadRequestException('tableToken is required for DINE_IN orders');
      }
      const table = await this.publicRepo.findTableByQrToken(
        restaurant.id,
        dto.tableToken,
      );
      if (!table) {
        throw new NotFoundException('Invalid table QR token');
      }
      tableId = table.id;
    }

    if (
      dto.orderType === OrderType.DELIVERY &&
      (!dto.customerName || !dto.customerPhone || !dto.deliveryAddress)
    ) {
      throw new BadRequestException(
        'Customer name, phone, and delivery address are required for delivery',
      );
    }

    const menuIds = dto.items.map((i) => i.menuItemId);
    const menuItems = await this.publicRepo.findMenuItemsByIds(
      restaurant.id,
      menuIds,
    );
    const menuMap = new Map(menuItems.map((m) => [m.id, m]));

    const financials = computeOrderFinancials({
      items: dto.items,
      menuMap,
      orderType: dto.orderType,
      vatPercentage: Number(restaurant.vatPercentage),
      defaultDeliveryFee: Number(restaurant.defaultDeliveryFee),
    });

    const orderNumber = `ORD-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
    const deliveryOtp =
      dto.orderType === OrderType.DELIVERY
        ? String(Math.floor(1000 + Math.random() * 9000))
        : null;

    const { order, updatedTable } = await this.publicRepo.createPublicOrder({
      orderNumber,
      restaurantId: restaurant.id,
      tableId,
      orderType: dto.orderType,
      subtotal: financials.subtotal,
      discountAmount: financials.discountAmount,
      vatAmount: financials.vatAmount,
      deliveryFee: financials.deliveryFee,
      totalAmount: financials.totalAmount,
      paymentMethod: dto.paymentMethod,
      customerName: dto.customerName,
      customerPhone: dto.customerPhone,
      deliveryAddress: dto.deliveryAddress,
      deliveryOtp,
      kitchenNotes: dto.kitchenNotes,
      lines: financials.lines,
    });

    this.eventsGateway.emitOrderNew(restaurant.id, order);
    if (updatedTable) {
      this.eventsGateway.emitTableUpdated(restaurant.id, updatedTable);
    }

    return order;
  }

  async trackOrder(orderId: string) {
    const order = await this.publicRepo.findOrderForTracking(orderId);
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const maxPrepMins = order.items.reduce(
      (max, item) => Math.max(max, item.menuItem?.prepTimeMins ?? 15),
      15,
    );

    return {
      id: order.id,
      orderNumber: order.orderNumber,
      orderType: order.orderType,
      status: order.status,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      subtotal: Number(order.subtotal),
      discountAmount: Number(order.discountAmount),
      vatAmount: Number(order.vatAmount),
      deliveryFee: Number(order.deliveryFee),
      totalAmount: Number(order.totalAmount),
      deliveryOtp: order.deliveryOtp,
      estimatedPrepMins: maxPrepMins,
      createdAt: order.createdAt,
      restaurant: order.restaurant,
      table: order.table,
      items: order.items.map((item) => ({
        id: item.id,
        itemNameSnapshot: item.itemNameSnapshot,
        quantity: item.quantity,
        unitPrice: Number(item.unitPrice),
        selectedVariant: item.selectedVariant,
        selectedAddons: item.selectedAddons,
        isPrepared: item.isPrepared,
      })),
    };
  }
}

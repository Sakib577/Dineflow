import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { OrderStatus, Role } from '@prisma/client';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';
import { CurrentUser, JwtUserPayload } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { SubscriptionGuard } from '../../common/guards/subscription.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import {
  AssignRiderDto,
  CreatePosOrderDto,
  OfflineSyncDto,
  SettleCashDto,
  UpdateOperationalTableStatusDto,
  UpdateOrderStatusDto,
  VerifyDeliveryDto,
} from './dto/operations.dto';
import { OperationsService } from './operations.service';

@ApiTags('Operations (POS / KDS / Waiter / Rider)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard, SubscriptionGuard)
@Roles(
  Role.OWNER,
  Role.MANAGER,
  Role.CASHIER,
  Role.CHEF,
  Role.WAITER,
  Role.RIDER,
)
@Controller('operations')
export class OperationsController {
  constructor(private readonly opsService: OperationsService) {}

  @Get('tables')
  listTables(@CurrentTenant() restaurantId: string) {
    return this.opsService.listTables(restaurantId);
  }

  @Get('menu')
  listMenu(@CurrentTenant() restaurantId: string) {
    return this.opsService.listMenu(restaurantId);
  }

  @Get('riders')
  listRiders(@CurrentTenant() restaurantId: string) {
    return this.opsService.listRiders(restaurantId);
  }

  @Get('orders/active')
  getActiveOrders(@CurrentTenant() restaurantId: string) {
    return this.opsService.getActiveOrders(restaurantId);
  }

  @Get('orders/history')
  getOrderHistory(
    @CurrentTenant() restaurantId: string,
    @Query('date') date?: string,
    @Query('status') status?: OrderStatus,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.opsService.getOrderHistory(restaurantId, {
      date,
      status,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 20,
    });
  }

  @Post('orders/pos')
  createPosOrder(
    @CurrentTenant() restaurantId: string,
    @CurrentUser() user: JwtUserPayload,
    @Body() dto: CreatePosOrderDto,
  ) {
    return this.opsService.createOrAppendPosOrder(restaurantId, user, dto);
  }

  @Post('orders/offline-sync')
  syncOfflineOrders(
    @CurrentTenant() restaurantId: string,
    @CurrentUser() user: JwtUserPayload,
    @Body() dto: OfflineSyncDto,
  ) {
    return this.opsService.syncOfflineOrders(restaurantId, user, dto);
  }

  @Patch('orders/:id/status')
  updateOrderStatus(
    @CurrentTenant() restaurantId: string,
    @Param('id') id: string,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.opsService.updateOrderStatus(restaurantId, id, dto.status);
  }

  @Patch('orders/:id/items/:itemId/toggle-prepared')
  toggleItemPrepared(
    @CurrentTenant() restaurantId: string,
    @Param('id') id: string,
    @Param('itemId') itemId: string,
  ) {
    return this.opsService.toggleItemPrepared(restaurantId, id, itemId);
  }

  @Patch('orders/:id/assign-rider')
  assignRider(
    @CurrentTenant() restaurantId: string,
    @Param('id') id: string,
    @Body() dto: AssignRiderDto,
  ) {
    return this.opsService.assignRider(restaurantId, id, dto.riderId);
  }

  @Post('orders/:id/verify-delivery')
  verifyDelivery(
    @CurrentTenant() restaurantId: string,
    @Param('id') id: string,
    @Body() dto: VerifyDeliveryDto,
  ) {
    return this.opsService.verifyDelivery(restaurantId, id, dto.otp);
  }

  @Post('orders/:id/settle-cash')
  settleCash(
    @CurrentTenant() restaurantId: string,
    @Param('id') id: string,
    @Body() dto: SettleCashDto,
  ) {
    return this.opsService.settleCash(restaurantId, id, dto);
  }

  @Patch('tables/:id/status')
  updateTableStatus(
    @CurrentTenant() restaurantId: string,
    @Param('id') id: string,
    @Body() dto: UpdateOperationalTableStatusDto,
  ) {
    return this.opsService.updateTableStatus(restaurantId, id, dto.status);
  }
}

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { SubscriptionGuard } from '../../common/guards/subscription.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import {
  CreateCategoryDto,
  CreateExpenseDto,
  CreateMenuItemDto,
  CreateStaffDto,
  CreateTableDto,
  DailyClosingDto,
  UpdateCategoryDto,
  UpdateMenuItemDto,
  UpdateStaffDto,
  UpdateTableDto,
} from './dto/tenant.dto';
import { TenantService } from './tenant.service';

@ApiTags('Tenant Management')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard, SubscriptionGuard)
@Roles(Role.OWNER, Role.MANAGER)
@Controller('tenant')
export class TenantController {
  constructor(private readonly tenantService: TenantService) {}

  @Get('analytics')
  getAnalytics(
    @CurrentTenant() restaurantId: string,
    @Query('range') range = '7d',
  ) {
    return this.tenantService.getAnalytics(restaurantId, range);
  }

  // Staff
  @Get('staff')
  listStaff(@CurrentTenant() restaurantId: string) {
    return this.tenantService.listStaff(restaurantId);
  }

  @Post('staff')
  createStaff(
    @CurrentTenant() restaurantId: string,
    @Body() dto: CreateStaffDto,
  ) {
    return this.tenantService.createStaff(restaurantId, dto);
  }

  @Patch('staff/:id')
  updateStaff(
    @CurrentTenant() restaurantId: string,
    @Param('id') id: string,
    @Body() dto: UpdateStaffDto,
  ) {
    return this.tenantService.updateStaff(restaurantId, id, dto);
  }

  @Delete('staff/:id')
  deleteStaff(
    @CurrentTenant() restaurantId: string,
    @Param('id') id: string,
  ) {
    return this.tenantService.deleteStaff(restaurantId, id);
  }

  // Tables
  @Get('tables')
  listTables(@CurrentTenant() restaurantId: string) {
    return this.tenantService.listTables(restaurantId);
  }

  @Post('tables')
  createTable(
    @CurrentTenant() restaurantId: string,
    @Body() dto: CreateTableDto,
  ) {
    return this.tenantService.createTable(restaurantId, dto);
  }

  @Patch('tables/:id')
  updateTable(
    @CurrentTenant() restaurantId: string,
    @Param('id') id: string,
    @Body() dto: UpdateTableDto,
  ) {
    return this.tenantService.updateTable(restaurantId, id, dto);
  }

  @Delete('tables/:id')
  deleteTable(
    @CurrentTenant() restaurantId: string,
    @Param('id') id: string,
  ) {
    return this.tenantService.deleteTable(restaurantId, id);
  }

  // Categories
  @Get('categories')
  listCategories(@CurrentTenant() restaurantId: string) {
    return this.tenantService.listCategories(restaurantId);
  }

  @Post('categories')
  createCategory(
    @CurrentTenant() restaurantId: string,
    @Body() dto: CreateCategoryDto,
  ) {
    return this.tenantService.createCategory(restaurantId, dto);
  }

  @Patch('categories/:id')
  updateCategory(
    @CurrentTenant() restaurantId: string,
    @Param('id') id: string,
    @Body() dto: UpdateCategoryDto,
  ) {
    return this.tenantService.updateCategory(restaurantId, id, dto);
  }

  @Delete('categories/:id')
  deleteCategory(
    @CurrentTenant() restaurantId: string,
    @Param('id') id: string,
  ) {
    return this.tenantService.deleteCategory(restaurantId, id);
  }

  // Menu Items
  @Get('menu-items')
  listMenuItems(@CurrentTenant() restaurantId: string) {
    return this.tenantService.listMenuItems(restaurantId);
  }

  @Post('menu-items')
  createMenuItem(
    @CurrentTenant() restaurantId: string,
    @Body() dto: CreateMenuItemDto,
  ) {
    return this.tenantService.createMenuItem(restaurantId, dto);
  }

  @Patch('menu-items/:id')
  updateMenuItem(
    @CurrentTenant() restaurantId: string,
    @Param('id') id: string,
    @Body() dto: UpdateMenuItemDto,
  ) {
    return this.tenantService.updateMenuItem(restaurantId, id, dto);
  }

  @Patch('menu-items/:id/toggle-availability')
  toggleAvailability(
    @CurrentTenant() restaurantId: string,
    @Param('id') id: string,
  ) {
    return this.tenantService.toggleMenuItemAvailability(restaurantId, id);
  }

  @Delete('menu-items/:id')
  deleteMenuItem(
    @CurrentTenant() restaurantId: string,
    @Param('id') id: string,
  ) {
    return this.tenantService.deleteMenuItem(restaurantId, id);
  }

  // Expenses
  @Get('expenses')
  listExpenses(@CurrentTenant() restaurantId: string) {
    return this.tenantService.listExpenses(restaurantId);
  }

  @Post('expenses')
  createExpense(
    @CurrentTenant() restaurantId: string,
    @Body() dto: CreateExpenseDto,
  ) {
    return this.tenantService.createExpense(restaurantId, dto);
  }

  @Delete('expenses/:id')
  deleteExpense(
    @CurrentTenant() restaurantId: string,
    @Param('id') id: string,
  ) {
    return this.tenantService.deleteExpense(restaurantId, id);
  }

  // Daily Closing Z-Reports
  @Post('daily-closing')
  createDailyClosing(
    @CurrentTenant() restaurantId: string,
    @CurrentUser('userId') userId: string,
    @Body() dto: DailyClosingDto,
  ) {
    return this.tenantService.createDailyClosing(
      restaurantId,
      userId,
      dto.reportDate,
    );
  }

  @Get('daily-closing')
  listDailyClosing(@CurrentTenant() restaurantId: string) {
    return this.tenantService.listDailyClosingReports(restaurantId);
  }
}

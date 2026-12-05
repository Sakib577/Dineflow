import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { AdminService } from './admin.service';
import {
  ListRestaurantsQueryDto,
  UpdatePlanDto,
  UpdateRestaurantStatusDto,
} from './dto/admin.dto';

@ApiTags('Super Admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.SUPER_ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('overview')
  getOverview() {
    return this.adminService.getOverview();
  }

  @Get('restaurants')
  listRestaurants(@Query() query: ListRestaurantsQueryDto) {
    return this.adminService.listRestaurants(query);
  }

  @Patch('restaurants/:id/status')
  updateRestaurantStatus(
    @Param('id') id: string,
    @Body() dto: UpdateRestaurantStatusDto,
  ) {
    return this.adminService.updateRestaurantStatus(id, dto);
  }

  @Get('plans')
  listPlans() {
    return this.adminService.listPlans();
  }

  @Patch('plans/:id')
  updatePlan(@Param('id') id: string, @Body() dto: UpdatePlanDto) {
    return this.adminService.updatePlan(id, dto);
  }
}

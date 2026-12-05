import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CreatePublicOrderDto } from './dto/public-menu.dto';
import { PublicMenuService } from './public-menu.service';

@ApiTags('Public Customer Menu')
@Controller('public')
export class PublicMenuController {
  constructor(private readonly publicMenuService: PublicMenuService) {}

  @Get('plans')
  listPlans() {
    return this.publicMenuService.listPlans();
  }

  @Get('restaurants/:slug/menu')
  getMenu(
    @Param('slug') slug: string,
    @Query('tableToken') tableToken?: string,
  ) {
    return this.publicMenuService.getPublicMenu(slug, tableToken);
  }

  @Post('restaurants/:slug/orders')
  createOrder(
    @Param('slug') slug: string,
    @Body() dto: CreatePublicOrderDto,
  ) {
    return this.publicMenuService.createPublicOrder(slug, dto);
  }

  @Get('orders/:id/track')
  trackOrder(@Param('id') id: string) {
    return this.publicMenuService.trackOrder(id);
  }
}

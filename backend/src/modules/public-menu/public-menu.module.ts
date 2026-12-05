import { Module } from '@nestjs/common';
import { PublicMenuController } from './public-menu.controller';
import { PublicMenuRepository } from './public-menu.repository';
import { PublicMenuService } from './public-menu.service';

@Module({
  controllers: [PublicMenuController],
  providers: [PublicMenuService, PublicMenuRepository],
})
export class PublicMenuModule {}

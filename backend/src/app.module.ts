import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AdminModule } from './modules/admin/admin.module';
import { AuthModule } from './modules/auth/auth.module';
import { OperationsModule } from './modules/operations/operations.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { PublicMenuModule } from './modules/public-menu/public-menu.module';
import { RealtimeModule } from './modules/realtime/realtime.module';
import { TenantModule } from './modules/tenant/tenant.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    RealtimeModule,
    AuthModule,
    AdminModule,
    TenantModule,
    PublicMenuModule,
    OperationsModule,
    PaymentsModule,
  ],
})
export class AppModule {}

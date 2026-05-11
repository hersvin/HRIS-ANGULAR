import { Module } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { RZAccounts, RZAddresses, RZOrders, RZProducts } from 'apps/hc-be-common';
import { TypegooseModule } from 'nestjs-typegoose';
@Module({
  imports: [TypegooseModule.forFeature([RZOrders, RZAccounts, RZProducts, RZAddresses])],
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}

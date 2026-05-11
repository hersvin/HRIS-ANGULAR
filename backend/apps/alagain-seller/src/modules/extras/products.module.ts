import { Module } from '@nestjs/common';
import { TypegooseModule } from 'nestjs-typegoose';
import { ALGNAccounts, KDCAccounts, KDCPosts, KDCVerificationLogs } from 'apps/hc-be-common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';

@Module({
  // imports: [TypegooseModule.forFeature([KDCAccounts, KDCPosts, KDCVerificationLogs])],
  imports: [TypegooseModule.forFeature([ALGNAccounts])],
  controllers: [ProductsController],
  providers: [ProductsService],
})
export class ProductsModule {}

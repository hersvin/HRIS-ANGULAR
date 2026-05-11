import { Module } from '@nestjs/common';
import { ProductInfoService } from './product-info.service';
import { ProductInfoController } from './product-info.controller';
import { AccountInfoCredential, AccountInfoPermission } from 'apps/hc-be-common';
import { TypegooseModule } from 'nestjs-typegoose';
@Module({
  imports: [TypegooseModule.forFeature([AccountInfoCredential, AccountInfoPermission])],
  controllers: [ProductInfoController],
  providers: [ProductInfoService],
})
export class ProductInfoModule {}

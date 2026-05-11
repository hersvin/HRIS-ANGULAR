import { Module } from '@nestjs/common';
import { TypegooseModule } from 'nestjs-typegoose';
import { ALGNProducts, ALGNExtras, ALGNExtrasGroups, ALGNVariations } from 'apps/hc-be-common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';

@Module({
  imports: [TypegooseModule.forFeature([ALGNProducts, ALGNExtras, ALGNExtrasGroups, ALGNVariations])],
  controllers: [ProductsController],
  providers: [ProductsService],
})
export class ProductsModule {}

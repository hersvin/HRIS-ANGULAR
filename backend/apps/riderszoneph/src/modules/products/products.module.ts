import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { RZProducts } from 'apps/hc-be-common';
import { TypegooseModule } from 'nestjs-typegoose';
@Module({
  imports: [TypegooseModule.forFeature([RZProducts])],
  controllers: [ProductsController],
  providers: [ProductsService],
})
export class ProductsModule {}

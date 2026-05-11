import { Module } from '@nestjs/common';
import { BrandsService } from './brands.service';
import { BrandsController } from './brands.controller';
import { RZBrands } from 'apps/hc-be-common';
import { TypegooseModule } from 'nestjs-typegoose';
@Module({
  imports: [TypegooseModule.forFeature([RZBrands])],
  controllers: [BrandsController],
  providers: [BrandsService],
})
export class BrandsModule {}

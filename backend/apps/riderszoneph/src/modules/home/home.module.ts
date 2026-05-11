import { Module } from '@nestjs/common';
import { HomeService } from './home.service';
import { HomeController } from './home.controller';
import { RZBrands } from 'apps/hc-be-common';
import { TypegooseModule } from 'nestjs-typegoose';
@Module({
  imports: [TypegooseModule.forFeature([RZBrands])],
  controllers: [HomeController],
  providers: [HomeService],
})
export class HomeModule {}

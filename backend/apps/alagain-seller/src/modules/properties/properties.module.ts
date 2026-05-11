import { Module } from '@nestjs/common';
import { TypegooseModule } from 'nestjs-typegoose';
import { ALGNBranches, ALGNProperties } from 'apps/hc-be-common';
import { PropertiesService } from './properties.service';
import { PropertiesController } from './properties.controller';

@Module({
  imports: [TypegooseModule.forFeature([ALGNProperties, ALGNBranches])],
  controllers: [PropertiesController],
  providers: [PropertiesService],
})
export class PropertiesModule {}

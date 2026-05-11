import { Module } from '@nestjs/common';
import { TriggerController } from './trigger.controller';
import { TriggerService } from './trigger.service';
import { TypegooseModule } from 'nestjs-typegoose';
import { RecruitmentCandidateBulkUpload } from 'apps/hrclap/common/databases';

@Module({
  imports: [TypegooseModule.forFeature([])],
  controllers: [TriggerController],
  providers: [TriggerService],
})
export class TriggerModule {}

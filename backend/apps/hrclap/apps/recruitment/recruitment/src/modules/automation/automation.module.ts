import { Module } from '@nestjs/common';
import { AutomationController } from './automation.controller';
import { AutomationService } from './automation.service';
import { TypegooseModule } from 'nestjs-typegoose';
import { RecruitmentAutomation } from 'apps/hrclap/common/databases';

@Module({
  imports: [TypegooseModule.forFeature([RecruitmentAutomation])],
  controllers: [AutomationController],
  providers: [AutomationService],
})
export class AutomationModule {}

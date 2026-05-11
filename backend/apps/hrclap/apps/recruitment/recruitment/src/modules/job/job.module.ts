import { Module } from '@nestjs/common';
import { JobController } from './job.controller';
import { JobService } from './job.service';
import { TypegooseModule } from 'nestjs-typegoose';
import { RecruitmentJob } from 'apps/hrclap/common/databases';

@Module({
  imports: [TypegooseModule.forFeature([RecruitmentJob])],
  controllers: [JobController],
  providers: [JobService],
})
export class JobModule {}

import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { TypegooseModule } from 'nestjs-typegoose';
import { HttpExceptionFilter } from 'apps/hrclap/common/decorators';

import { WorkspaceModule } from './modules/workspace/workspace.module';
import { CandidateBulkUploadModule } from './modules/candidate/bulk-upload/bulk-upload.module';
import { CandidateModule } from './modules/candidate/candidate/candidate.module';
import { JobModule } from './modules/job/job.module';
import { AutomationModule } from './modules/automation/automation.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: `.env.hrclap-recruitment`,
    }),
    TypegooseModule.forRoot(process.env.MONGODB_URL),
    WorkspaceModule,
    CandidateModule,
    CandidateBulkUploadModule,
    JobModule,
    AutomationModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
  ],
})
export class RecruitmentModule {}

import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { TypegooseModule } from 'nestjs-typegoose';
import { HttpExceptionFilter } from 'apps/hrclap/common/decorators';
import { BulkUploadModule } from './modules/recruitment/candidate/bulk-upload/bulk-upload.module';

// import { RecruitmentModule } from './modules/recruitment/recruitment.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: `.env.hrclap-big-data`,
    }),
    TypegooseModule.forRoot(process.env.MONGODB_URL),
    // RecruitmentModule,
    BulkUploadModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
  ],
})
export class BigDataModule {}

import { Module } from '@nestjs/common';
import { CandidateBulkUploadController } from './bulk-upload.controller';
import { CandidateBulkUploadService } from './bulk-upload.service';
import { TypegooseModule } from 'nestjs-typegoose';
import { RecruitmentCandidateBulkUpload } from 'apps/hrclap/common/databases';

@Module({
  imports: [TypegooseModule.forFeature([RecruitmentCandidateBulkUpload])],
  controllers: [CandidateBulkUploadController],
  providers: [CandidateBulkUploadService],
})
export class CandidateBulkUploadModule {}

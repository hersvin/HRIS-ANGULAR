import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { BulkUploadController } from './bulk-upload.controller';
import { BulkUploadService } from './bulk-upload.service';
import { TypegooseModule } from 'nestjs-typegoose';
import {
  RecruitmentCandidate,
  // SSOAccount,
  // SSOAccountContact,
  // SSOAccountCredential,
  // SSOOrganization,
  // RecruitmentWorkspace,
  // RecruitmentWorkspaceSpace,
  // SSOTokenVerification,
  // RecruitmentWorkspaceSpaceSpaceAssignedAccount,
  RecruitmentCandidateBulkUpload,
} from 'apps/hrclap/common/databases';
import { AWSS3Service } from 'apps/hrclap/common/services';
import { CandidateService } from 'apps/hrclap/apps/recruitment/recruitment/src/modules/candidate/candidate/candidate.service';

@Module({
  imports: [
    TypegooseModule.forFeature([
      // SSOAccount,
      // SSOAccountContact,
      // SSOAccountCredential,
      // SSOOrganization,
      // SSOTokenVerification,
      // RecruitmentWorkspace,
      // RecruitmentWorkspaceSpace,
      // RecruitmentWorkspaceSpaceSpaceAssignedAccount,
      RecruitmentCandidateBulkUpload,
      RecruitmentCandidate,
    ]),
  ],
  controllers: [BulkUploadController],
  providers: [BulkUploadService, AWSS3Service, CandidateService],
})
export class BulkUploadModule {}

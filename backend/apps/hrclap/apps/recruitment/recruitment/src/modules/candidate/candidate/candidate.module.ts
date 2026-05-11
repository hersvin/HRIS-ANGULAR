import { Module } from '@nestjs/common';
import { CandidateController } from './candidate.controller';
import { CandidateService } from './candidate.service';
import { TypegooseModule } from 'nestjs-typegoose';
import { RecruitmentCandidate, RecruitmentCandidateBulkUpload } from 'apps/hrclap/common/databases';

@Module({
  imports: [TypegooseModule.forFeature([RecruitmentCandidate, RecruitmentCandidateBulkUpload])],
  controllers: [CandidateController],
  providers: [CandidateService],
})
export class CandidateModule {}

import { Module } from '@nestjs/common';
import { WorkspaceController } from './workspace.controller';
import { WorkspaceService } from './workspace.service';
import { TypegooseModule } from 'nestjs-typegoose';
import {
  SSOAccount,
  SSOAccountContact,
  SSOAccountCredential,
  SSOOrganization,
  RecruitmentWorkspace,
  RecruitmentWorkspaceSpace,
  SSOTokenVerification,
  RecruitmentWorkspaceSpaceSpaceAssignedAccount,
} from 'apps/hrclap/common/databases';

@Module({
  imports: [
    TypegooseModule.forFeature([
      SSOAccount,
      SSOAccountContact,
      SSOAccountCredential,
      SSOOrganization,
      SSOTokenVerification,
      RecruitmentWorkspace,
      RecruitmentWorkspaceSpace,
      RecruitmentWorkspaceSpaceSpaceAssignedAccount,
    ]),
  ],
  controllers: [WorkspaceController],
  providers: [WorkspaceService],
})
export class WorkspaceModule {}

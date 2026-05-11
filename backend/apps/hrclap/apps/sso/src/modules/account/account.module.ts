import { Module } from '@nestjs/common';
import { AccountController } from './account.controller';
import { AccountService } from './account.service';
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
  controllers: [AccountController],
  providers: [AccountService],
})
export class AccountModule {}

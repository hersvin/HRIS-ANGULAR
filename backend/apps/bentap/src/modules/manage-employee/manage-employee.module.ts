import {
  AccountInfo,
  Verification,
  OrganizationInfo,
  AccountInfoSession,
  AccountInfoContact,
  AccountInfoPermission,
  AccountInfoCredential,
  OrganizationInfoOffice,
} from 'apps/hc-be-common';
import { Module } from '@nestjs/common';
import { ManageEmployeeService } from './manage-employee.service';
import { ManageEmployeeController } from './manage-employee.controller';
import { TypegooseModule } from 'nestjs-typegoose';

@Module({
  imports: [
    TypegooseModule.forFeature([
      AccountInfo,
      Verification,
      OrganizationInfo,
      AccountInfoContact,
      AccountInfoSession,
      AccountInfoCredential,
      AccountInfoPermission,
      OrganizationInfoOffice,
    ]),
  ],
  controllers: [ManageEmployeeController],
  providers: [ManageEmployeeService],
})
export class ManageEmployeeModule {}

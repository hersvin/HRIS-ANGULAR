import {
  Account,
  Verification,
  Organization,
  AccountSession,
  AccountContact,
  AccountPermission,
  AccountCredential,
  OrganizationOffice,
} from 'apps/hc-be-common';
import { Module } from '@nestjs/common';
import { ManageEmployeeService } from './manage-employee.service';
import { ManageEmployeeController } from './manage-employee.controller';
import { TypegooseModule } from 'nestjs-typegoose';

@Module({
  imports: [
    TypegooseModule.forFeature([
      Account,
      Verification,
      Organization,
      AccountContact,
      AccountSession,
      AccountCredential,
      AccountPermission,
      OrganizationOffice,
    ]),
  ],
  controllers: [ManageEmployeeController],
  providers: [ManageEmployeeService],
})
export class ManageEmployeeModule {}

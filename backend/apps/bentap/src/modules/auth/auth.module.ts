import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { TypegooseModule } from 'nestjs-typegoose';
import {
  AccountInfo,
  Verification,
  OrganizationInfo,
  AccountInfoContact,
  AccountInfoSession,
  AccountInfoPermission,
  AccountInfoCredential,
  OrganizationInfoOffice,
} from 'apps/hc-be-common';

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
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}

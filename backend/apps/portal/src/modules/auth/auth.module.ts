import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { TypegooseModule } from 'nestjs-typegoose';
import {
  Account,
  Verification,
  Organization,
  AccountContact,
  AccountSession,
  AccountPermission,
  AccountCredential,
  OrganizationOffice,
} from 'apps/hc-be-common';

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
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}

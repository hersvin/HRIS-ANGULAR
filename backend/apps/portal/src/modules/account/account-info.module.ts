import { Module } from '@nestjs/common';
import { AccountService } from './account.service';
import { AccountController } from './account.controller';
import { AccountCredential, AccountPermission } from 'apps/hc-be-common';
import { TypegooseModule } from 'nestjs-typegoose';
@Module({
  imports: [TypegooseModule.forFeature([AccountCredential, AccountPermission])],
  controllers: [AccountController],
  providers: [AccountService],
})
export class AccountModule {}

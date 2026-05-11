import { Module } from '@nestjs/common';
import { AccountInfoService } from './account-info.service';
import { AccountInfoController } from './account-info.controller';
import { AccountInfoCredential, AccountInfoPermission } from 'apps/hc-be-common';
import { TypegooseModule } from 'nestjs-typegoose';
@Module({
  imports: [TypegooseModule.forFeature([AccountInfoCredential, AccountInfoPermission])],
  controllers: [AccountInfoController],
  providers: [AccountInfoService],
})
export class AccountInfoModule {}

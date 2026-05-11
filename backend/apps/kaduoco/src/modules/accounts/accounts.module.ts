import { Module } from '@nestjs/common';
import { TypegooseModule } from 'nestjs-typegoose';
import { KDCAccounts, KDCPosts, KDCVerificationLogs } from 'apps/hc-be-common';
import { AccountsService } from './accounts.service';
import { AccountsController } from './accounts.controller';

@Module({
  imports: [TypegooseModule.forFeature([KDCAccounts, KDCPosts, KDCVerificationLogs])],
  controllers: [AccountsController],
  providers: [AccountsService],
})
export class AccountsModule {}

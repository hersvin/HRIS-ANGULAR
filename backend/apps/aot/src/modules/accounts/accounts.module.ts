import { Module } from '@nestjs/common';
import { TypegooseModule } from 'nestjs-typegoose';
import { AOTAcademics, AOTAccounts, AOTVerificationLogs } from 'apps/hc-be-common';
import { AccountsService } from './accounts.service';
import { AccountsController } from './accounts.controller';

@Module({
  imports: [TypegooseModule.forFeature([AOTAccounts, AOTAcademics, AOTVerificationLogs])],
  controllers: [AccountsController],
  providers: [AccountsService],
})
export class AccountsModule {}

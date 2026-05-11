import { Module } from '@nestjs/common';
import { TypegooseModule } from 'nestjs-typegoose';
import { ALGNAccounts, ALGNVerificationLogs } from 'apps/hc-be-common';
import { AccountsService } from './accounts.service';
import { AccountsController } from './accounts.controller';

@Module({
  imports: [TypegooseModule.forFeature([ALGNAccounts, ALGNVerificationLogs])],
  controllers: [AccountsController],
  providers: [AccountsService],
})
export class AccountsModule {}

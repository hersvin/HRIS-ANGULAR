import { Module } from '@nestjs/common';
import { AccountInfoSessionService } from './account-info-session.service';
import { AccountInfoSessionController } from './account-info-session.controller';

@Module({
  controllers: [AccountInfoSessionController],
  providers: [AccountInfoSessionService]
})
export class AccountInfoSessionModule {}

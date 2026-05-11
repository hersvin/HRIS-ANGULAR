import { Module } from '@nestjs/common';
import { TypegooseModule } from 'nestjs-typegoose';
import { BlindChatService } from './blind-chat.service';
import { BlindChatController } from './blind-chat.controller';
import { KDCAccounts } from 'apps/hc-be-common';

@Module({
  imports: [TypegooseModule.forFeature([KDCAccounts])],
  controllers: [BlindChatController],
  providers: [BlindChatService],
})
export class BlindChatModule {}

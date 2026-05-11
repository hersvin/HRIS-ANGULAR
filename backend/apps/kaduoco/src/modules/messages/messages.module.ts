import { Module } from '@nestjs/common';
import { TypegooseModule } from 'nestjs-typegoose';
import { MessagesService } from './messages.service';
import { MessagesController } from './messages.controller';
import { KDCMessagesHeads, KDCMessagesConversations, KDCAccounts } from 'apps/hc-be-common';

@Module({
  imports: [TypegooseModule.forFeature([KDCMessagesHeads, KDCMessagesConversations, KDCAccounts])],
  controllers: [MessagesController],
  providers: [MessagesService],
})
export class MessagesModule {}

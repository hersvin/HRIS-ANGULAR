import { Module, OnModuleInit } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { TypegooseModule } from 'nestjs-typegoose';
import { HttpExceptionFilter } from './decorators/http-exception.filter';
import { AccountsModule } from './modules/accounts/accounts.module';
import { BlindChatModule } from './modules/blind-chat/blind-chat.module';
import { WebSocketGatewayModule } from './modules/gateway/websocket.module';
import { MessagesModule } from './modules/messages/messages.module';
import { MongooseWatcher } from './modules/watcher';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: `.env.kaduoco`,
    }),
    TypegooseModule.forRoot(process.env.MONGODB_URL),
    AccountsModule,
    BlindChatModule,
    MessagesModule,
    WebSocketGatewayModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    MongooseWatcher,
  ],
})
export class KaduocoModule implements OnModuleInit {
  constructor(private mongooseWatcher: MongooseWatcher) {}

  public onModuleInit(): void {
    // Initiate listening a changes in mongodb
    this.mongooseWatcher.initiate();
  }
}

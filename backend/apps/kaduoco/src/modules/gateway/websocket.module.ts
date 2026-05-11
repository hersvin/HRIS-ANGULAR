import { Module } from '@nestjs/common';
import { TypegooseModule } from 'nestjs-typegoose';
import { KDCAccounts, KDCPosts, KDCVerificationLogs } from 'apps/hc-be-common';
import { KDCWebSocketGateway } from './websocket.gateway';

@Module({
  imports: [TypegooseModule.forFeature([KDCAccounts])],
  controllers: [],
  providers: [KDCWebSocketGateway],
})
export class WebSocketGatewayModule {}

import {
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { ReturnModelType } from '@typegoose/typegoose';
import { KDCAccounts } from 'apps/hc-be-common';
import { isEmpty } from 'lodash';
import { InjectModel } from 'nestjs-typegoose';

import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class KDCWebSocketGateway implements OnGatewayDisconnect, OnGatewayInit, OnGatewayConnection {
  constructor(@InjectModel(KDCAccounts) private readonly accounts: ReturnModelType<typeof KDCAccounts>) {}
  @WebSocketServer()
  public server: Server;

  public async handleConnection(client: Socket): Promise<void> {
    console.log('handleConnection ', client.handshake.query, client.id);

    const socketId = client.id;
    const accountId = client.handshake.query.accountId;
    if (!isEmpty(accountId)) {
      await this.accounts.findOneAndUpdate(
        { _id: accountId },
        {
          $push: {
            sockets: {
              id: socketId,
              status: 'online',
              onlineAt: new Date().toISOString(),
            },
          },
        },
      );
    }
  }

  public async handleDisconnect(client: Socket): Promise<void> {
    console.log('handleDisconnect ', client.id);
    const accountId = client.handshake.query.accountId;
    const socketId = client.id;
    if (!isEmpty(accountId)) {
      await this.accounts.findOneAndUpdate({ _id: accountId }, { $pull: { sockets: { id: socketId } } });
    }
  }

  @SubscribeMessage('send-message')
  public async sendMessage(@MessageBody() data: any): Promise<void> {
    console.log('data send mesage', data);
    this.server.emit('receive-message', { message: 'Message from server' });
  }
}

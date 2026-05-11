import { CustomNodeJsGlobal } from 'custom';
import {
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';

import { Server, Socket } from 'socket.io';
// import { createWebRtcTransport } from '../mediasoup/startMediaSoup';

declare const global: CustomNodeJsGlobal;

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class ConferenceGateway implements OnGatewayDisconnect, OnGatewayInit, OnGatewayConnection {
  @WebSocketServer()
  public server: Server;

  public async handleConnection(client: Socket): Promise<void> {
    // console.log('handleConnection ', client.handshake.query, client.handshake.headers, client.id);
  }

  public async handleDisconnect(client: Socket): Promise<void> {
    // console.log('handleDisconnect ', client.id);
  }

  public async afterInit(): Promise<void> {
    console.log('afterInit ', global.MSWorker.length);
  }

  @SubscribeMessage('connection')
  public async connection(): Promise<void> {
    // noop
  }

  @SubscribeMessage('get-rtp-capabilities')
  public async getRtpCapabilities(): Promise<void> {
    return (global.MSWorker[0].router as any).rtpCapabilities;
  }

  @SubscribeMessage('create-webrtc-transport-for-producer')
  public async createWebRtcTransportForProducer(): Promise<void> {
    // const transportProducer = await createWebRtcTransport();
    // return transportProducer;
  }

  @SubscribeMessage('transport-produce')
  public async transportConnect(@MessageBody() dtlsParameters: any): Promise<void> {}
}

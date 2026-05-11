import mediasoup from 'mediasoup';
import { RTPConfig } from '../config';
import { ConferenceGateway } from './conference.gateway';

export class RTPMediasoup {
  public async createWorker(): Promise<mediasoup.types.Worker> {
    const worker = await mediasoup.createWorker(RTPConfig.MEDIASOUP_SETTINGS.worker);
    console.log(`worker pid`, worker);

    worker.on('died', (error) => {
      setTimeout(() => process.exit(1), 2000); // exit in 2 seconds
    });

    return worker;
  }
}

import * as mediasoup from 'mediasoup';
import { Router } from 'mediasoup/node/lib/Router';

export interface CustomNodeJsGlobal extends NodeJS.Global {
  MSWorker: Array<{ worker: mediasoup.types.Worker; workerPID: number; router: mediasoup.types.Router; clientsCount: number; roomsCount: number }>;
  producer: any;
  mediasoupRouter: Array<{
    worker: mediasoup.types.Worker;
    workerPID: number;
    router: mediasoup.types.Router;
    clientsCount: number;
    roomsCount: number;
  }>;
}

import * as mediasoup from 'mediasoup';
import { WorkerLogLevel } from 'mediasoup/node/lib/Worker';
import { CONFIG } from '../config';

export const createMediasoupWorker = async () => {
  // const worker = await mediasoup.createWorker({
  //   logLevel: CONFIG.mediasoup.worker.logLevel as WorkerLogLevel,
  //   logTags: CONFIG.mediasoup.worker.logTags,
  //   rtcMinPort: CONFIG.mediasoup.worker.rtcMinPort,
  //   rtcMaxPort: CONFIG.mediasoup.worker.rtcMaxPort,
  // });
  // worker.on('died', () => {
  //   console.error('mediasoup worker died, exiting in 2 seconds... [pid:%d]', worker.pid);
  //   setTimeout(() => process.exit(1), 2000);
  // });
  // const mediaCodecs = CONFIG.mediasoup.router.mediaCodecs;
  // const mediasoupRouter = await worker.createRouter({ mediaCodecs });
  // return mediasoupRouter;

  const workers: Array<{
    worker: mediasoup.types.Worker;
    workerPID: number;
    router: mediasoup.types.Router;
    clientsCount: number;
    roomsCount: number;
  }> = [];

  const cpus = require('os').cpus().length;

  for (let i = 0; i < cpus; i++) {
    let worker = await mediasoup.createWorker({
      logLevel: CONFIG.mediasoup.worker.logLevel as WorkerLogLevel,
      logTags: CONFIG.mediasoup.worker.logTags,
      rtcMinPort: CONFIG.mediasoup.worker.rtcMinPort,
      rtcMaxPort: CONFIG.mediasoup.worker.rtcMaxPort,
    });

    worker.on('died', () => {
      console.error('mediasoup worker died (this should never happen)');
      process.exit(1);
    });

    const mediaCodecs = CONFIG.mediasoup.router.mediaCodecs;
    const router = await worker.createRouter({ mediaCodecs });

    workers.push({ worker, workerPID: worker.pid, router, clientsCount: 0, roomsCount: 0 });
  }

  return workers;
};

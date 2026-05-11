import { CustomNodeJsGlobal } from 'custom';
import * as mediasoup from 'mediasoup';
import { config } from './config';

declare const global: CustomNodeJsGlobal;

export async function startMediaSoup() {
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
      logLevel: config.mediasoup.worker.logLevel,
      logTags: config.mediasoup.worker.logTags,
      rtcMinPort: config.mediasoup.worker.rtcMinPort,
      rtcMaxPort: config.mediasoup.worker.rtcMaxPort,
    });

    worker.on('died', () => {
      console.error('mediasoup worker died (this should never happen)');
      process.exit(1);
    });

    const mediaCodecs = config.mediasoup.router.mediaCodecs;
    const router = await worker.createRouter({ mediaCodecs });

    workers.push({ worker, workerPID: worker.pid, router, clientsCount: 0, roomsCount: 0 });
  }

  return workers;
}

export const createWebRtcTransport = async (): Promise<any> => {
  return new Promise(async (resolve, reject) => {
    try {
      const webRtcTransport_options = {
        listenIps: [
          {
            ip: '0.0.0.0', // replace with relevant IP address
          },
        ],
        enableUdp: true,
        enableTcp: true,
        preferUdp: true,
      };

      let transport = await global.MSWorker[0].router.createWebRtcTransport(webRtcTransport_options);

      transport.on('dtlsstatechange', (dtlsState) => {
        if (dtlsState === 'closed') {
          transport.close();
        }
      });

      transport.on('routerclose', () => {
        console.error('transport closed');
      });

      transport.on('trace', () => {
        console.error('transport trace');
      });

      await transport.connect({
        dtlsParameters: transport.dtlsParameters,
      });

      global.producer = transport;

      resolve({
        id: transport.id,
        iceParameters: transport.iceParameters,
        iceCandidates: transport.iceCandidates,
        dtlsParameters: transport.dtlsParameters,
      });

      return transport;
    } catch (error) {
      console.log(error);
      resolve({
        error: error,
      });
    }
  });
};

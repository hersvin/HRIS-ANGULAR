import { CustomNodeJsGlobal } from 'custom';
declare const global: CustomNodeJsGlobal;

/**
 * 1. Client fetch available capabilities
 * */
export const onMediasoupRouterRtpCapabilities = () => {
  global.mediasoupRouter.forEach((router, index) => {
    console.log(index, ' => ', router.clientsCount, router.roomsCount, router.workerPID);
  });
  return global.mediasoupRouter[0].router.rtpCapabilities;
};

/**
 * 2. Client create a producer to send media stream to other participants
 * */
export const onCreateProducerTransport = async (event: string, ws: WebSocket) => {
  console.log(event);
  try {
    const { transport, params } = await createWebRtcTransport(global.mediasoupRouter);
    producerTransport = transport;
    send(ws, 'pubTransportCreated', params);
    console.log('pubTransportCreated: ', params);
  } catch (error) {
    console.log('on create producer: ', error);
    send(ws, 'error', error);
  }
};

const createWebRtcTransport = async (mediasoupRouter: Router) => {
  const { maxIncomingBitrate, initialAvailableOutgoingBitrate } = config.mediasoup.webRtcTransport;

  // const mediasoupRouter = getMediasoupWorker().router;

  const transport = await mediasoupRouter.createWebRtcTransport({
    listenIps: config.mediasoup.webRtcTransport.listenIps,
    enableUdp: true,
    enableTcp: true,
    preferUdp: true,
    initialAvailableOutgoingBitrate,
  });
  if (maxIncomingBitrate) {
    try {
      await transport.setMaxIncomingBitrate(maxIncomingBitrate);
    } catch (error) {}
  }
  return {
    transport,
    params: {
      id: transport.id,
      iceParameters: transport.iceParameters,
      iceCandidates: transport.iceCandidates,
      dtlsParameters: transport.dtlsParameters,
    },
  };
};

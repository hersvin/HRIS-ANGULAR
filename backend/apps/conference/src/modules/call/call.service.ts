import { HttpStatus, Injectable } from '@nestjs/common';
import { InitiateCallDTO } from './dto/call.dto';
import { IResponseHandlerParams, ResponseHandlerService, STATUS_CODE } from 'apps/hc-be-common';
import { onMediasoupRouterRtpCapabilities } from '../../mediasoup';

@Injectable()
export class CallService {
  constructor() {}

  public async call(): Promise<IResponseHandlerParams> {
    console.log(require('os').constants);
    return ResponseHandlerService({
      success: false,
      httpCode: HttpStatus.OK,
      statusCode: STATUS_CODE.HAS_DATA,
      data: onMediasoupRouterRtpCapabilities(),
    });
  }
}

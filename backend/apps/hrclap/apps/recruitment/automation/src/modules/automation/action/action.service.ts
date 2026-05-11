import { HttpStatus, Injectable } from '@nestjs/common';
import { ResponseHandlerService } from 'apps/hrclap/common/services';
import { ActionStatus } from 'apps/hrclap/common/constants';
import { IAuthTokenPayload, IResponseHandlerParams } from 'apps/hrclap/common/interfaces';
import { ActionDTO } from './dto';
import { InjectQueue } from 'agenda-nest';
import { Every, OnQueueReady, Queue } from 'agenda-nest';
import Agenda from 'agenda';
import { ActionQueue } from './action.queue';

@Injectable()
export class ActionService {
  constructor(private readonly actionQueue: ActionQueue) {}

  public async evaluate(body: ActionDTO, tokenData: IAuthTokenPayload): Promise<IResponseHandlerParams> {
    try {
      // await this.agendaNotification.schedule('******', 'sendNotification', {
      //   to: 'user@example.com',
      // });
      this.actionQueue.start();
      return ResponseHandlerService({
        success: false,
        httpCode: HttpStatus.BAD_REQUEST,
        statusCode: ActionStatus.REQUEST_DENIED,
        message: 'Request cannot process',
      });
    } catch (error) {
      console.log(error);
      return ResponseHandlerService({
        success: false,
        httpCode: HttpStatus.INTERNAL_SERVER_ERROR,
        statusCode: ActionStatus.INTERNAL_SERVER_ERROR,
        message: 'Unable to process your data',
        errorDetails: error,
      });
    }
  }

  public async resume(body: ActionDTO, tokenData: IAuthTokenPayload): Promise<IResponseHandlerParams> {
    try {
      // await this.agendaNotification.schedule('******', 'sendNotification', {
      //   to: 'user@example.com',
      // });
      this.actionQueue.resume();
      return ResponseHandlerService({
        success: false,
        httpCode: HttpStatus.BAD_REQUEST,
        statusCode: ActionStatus.REQUEST_DENIED,
        message: 'Request cannot process',
      });
    } catch (error) {
      console.log(error);
      return ResponseHandlerService({
        success: false,
        httpCode: HttpStatus.INTERNAL_SERVER_ERROR,
        statusCode: ActionStatus.INTERNAL_SERVER_ERROR,
        message: 'Unable to process your data',
        errorDetails: error,
      });
    }
  }
}

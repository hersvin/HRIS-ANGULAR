import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from '@nestjs/common';
import { Response } from 'express';
import { ResponseHandlerService } from '../../services';
import { ActionStatus } from '../../constants';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const status = exception.getStatus();

    if (status === 404) {
      response.status(status).json(
        ResponseHandlerService({
          success: false,
          httpCode: exception.getStatus(),
          statusCode: ActionStatus.NOT_FOUND,
          message: `API not found`,
        }),
      );
    }
    if (status === 400) {
      // Bad request (possible error from class validator/joi)
      let classValidatorMessage: string =
        typeof exception.getResponse()['message'] === 'object' ? exception.getResponse()['message'][0] : exception.getResponse()['message'];

      if (classValidatorMessage.split(':').length > 0) {
        const splittedMessages = classValidatorMessage.split(':');
        let singleError = splittedMessages[0].trim();
        if (splittedMessages.shift().split(',').length > 0) {
          const subSplittedMessages = splittedMessages.shift().split(',');
          singleError = subSplittedMessages[0].trim();
        }
        classValidatorMessage = singleError.replace(/['"]+/g, '');
      }

      response.status(200).json(
        ResponseHandlerService({
          success: false,
          httpCode: exception.getStatus(),
          statusCode: ActionStatus.REQUEST_DENIED,
          message: classValidatorMessage,
          errorDetails: exception.getResponse(),
        }),
      );
    }
  }
}

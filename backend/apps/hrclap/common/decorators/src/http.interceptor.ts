import { Injectable, NestInterceptor, ExecutionContext, CallHandler, HttpStatus } from '@nestjs/common';
import { isEmpty } from 'lodash';
import { NodeRSADecryptService, ResponseHandlerService, SameUserAgent } from '../../services';
import { ActionStatus } from '../../constants';
import { IAuthToken } from '../../interfaces';

@Injectable()
export class HTTPInterceptor implements NestInterceptor {
  constructor() {} // private readonly accountInfoSession: Model<AccountInfoSessionDocument>, // @InjectModel(AccountInfoSession.name)

  public async intercept(context: ExecutionContext, next: CallHandler): Promise<any> {
    const headers = context.switchToHttp().getRequest().headers;

    // console.log('headers', headers);
    const authorization = headers['authorization'];
    // console.log('authorization', authorization);
    if (isEmpty(authorization) || isEmpty(NodeRSADecryptService(authorization))) {
      return ResponseHandlerService({
        success: false,
        httpCode: HttpStatus.UNAUTHORIZED,
        statusCode: ActionStatus.REQUEST_DENIED,
        message: 'Client request has not been completed because it lacks of valid authorization for the requested resource',
      });
    }

    const decryptedXAuthToken = NodeRSADecryptService(authorization) as IAuthToken;

    // console.log('xAuthToken', decryptedXAuthToken);

    const userAgent = context.switchToHttp().getRequest()?.useragent?.source;

    // console.log('headers ', context.switchToHttp().getRequest().useragent.source);
    // Manage use session here
    // check token is match in the db
    // if match extend the token life to 1day.
    // If expired already, tell the user to continue the session and enter the password to extend the life of session
    // moment('Sat, 12 Mar 2022 10:46:29 GMT').isAfter('Sat, 12 Mar 2022 10:46:25 GMT');
    if (userAgent) {
      const sameUserAgent = SameUserAgent(userAgent, userAgent);
      if (sameUserAgent) {
        headers['payload'] = decryptedXAuthToken.payload;
        delete headers['authorization'];
      }
      if (!sameUserAgent) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.UNAUTHORIZED,
          statusCode: ActionStatus.REQUEST_DENIED,
          message: 'Session has been expired',
        });
      }
    }

    return next.handle();
  }
}

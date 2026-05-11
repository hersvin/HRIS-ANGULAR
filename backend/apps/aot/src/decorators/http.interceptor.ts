import { Injectable, NestInterceptor, ExecutionContext, CallHandler, HttpStatus } from '@nestjs/common';
import { ResponseHandlerService, STATUS_CODE, SameUserAgent, NodeRSADecryptService, IAuthToken } from 'apps/hc-be-common';
import { isEmpty } from 'lodash';

@Injectable()
export class HTTPInterceptor implements NestInterceptor {
  constructor() {} // private readonly accountInfoSession: Model<AccountInfoSessionDocument>, // @InjectModel(AccountInfoSession.name)

  public async intercept(context: ExecutionContext, next: CallHandler): Promise<any> {
    const headers = context.switchToHttp().getRequest().headers;

    const xAuthToken = headers['x-auth'];

    if (isEmpty(xAuthToken) || isEmpty(NodeRSADecryptService(xAuthToken))) {
      return ResponseHandlerService({
        success: false,
        httpCode: HttpStatus.UNAUTHORIZED,
        statusCode: STATUS_CODE.REQUEST_DENIED,
        message: 'Client request has not been completed because it lacks valid authentication credentials for the requested resource',
      });
    }

    const decryptedXAuthToken = NodeRSADecryptService(xAuthToken) as IAuthToken;

    context.switchToHttp().getRequest().headerSession = decryptedXAuthToken.payload;

    console.log('xAuthToken', decryptedXAuthToken);

    const userAgent = context.switchToHttp().getRequest()?.useragent?.source;

    console.log('userAgent ', userAgent);

    // console.log('headers ', context.switchToHttp().getRequest().useragent.source);
    // Manage use session here
    // check token is match in the db
    // if match extend the token life to 1day.
    // If expired already, tell the user to continue the session and enter the password to extend the life of session
    // moment('Sat, 12 Mar 2022 10:46:29 GMT').isAfter('Sat, 12 Mar 2022 10:46:25 GMT');
    if (userAgent) {
      // const accountInfoSession = await this.accountInfoSession.findOneAndUpdate();
      const sameUserAgent = SameUserAgent(userAgent, userAgent);
      console.log('sameUserAgent ', sameUserAgent);
      // if (!sameUserAgent) {
      // }
      // return ResponseHandlerService({
      //   success: false,
      //   httpCode: HttpStatus.UNAUTHORIZED,
      //   statusCode: STATUS_CODE.REQUEST_DENIED,
      //   message: 'Session has been expired',
      //   data: accountInfoSession,
      // });
    }
    return next.handle();
  }
}

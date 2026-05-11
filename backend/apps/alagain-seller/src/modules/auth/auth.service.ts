import { HttpStatus, Injectable } from '@nestjs/common';
import { CreateAccountDTO, UpdateTokenDTO } from './dto';
import {
  IResponseHandlerParams,
  ResponseHandlerService,
  STATUS_CODE,
  CODE_GENERATOR,
  PASSWORD_HASHER,
  CODE_COUNT,
  NodeRSAEncryptService,
  VERIFICATION_TOKEN_DATA,
  GENERATE_AUTHORIZATION_TOKEN,
  PASSWORD_MATCHED,
  ALGNAccounts,
  ALGNVerificationLogs,
  IAuthorizationTokenData,
  ALGNProperties,
  ALGNBranches,
} from 'apps/hc-be-common';
import { ReturnModelType } from '@typegoose/typegoose';
import { InjectModel } from 'nestjs-typegoose';
import { isEmpty } from 'lodash';
import { isEmail } from 'class-validator';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(ALGNAccounts) private readonly accounts: ReturnModelType<typeof ALGNAccounts>, // @InjectModel(ALGNProperties) private readonly properties: ReturnModelType<typeof ALGNProperties>, // @InjectModel(ALGNVerificationLogs) private readonly verificationLogs: ReturnModelType<typeof ALGNVerificationLogs>, // @InjectModel(ALGNBranches) private readonly branches: ReturnModelType<typeof ALGNBranches>,
  ) {}

  public async token(body: UpdateTokenDTO, data: IAuthorizationTokenData, headers: Headers): Promise<IResponseHandlerParams> {
    try {
      console.log('data ', data);
      const account = await this.accounts.findOne({
        _id: data.accountId,
      });

      if (isEmpty(account)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.NOT_FOUND,
          statusCode: STATUS_CODE.NOT_FOUND,
          message: 'Account does not exist',
        });
      }

      const authorizationToken = GENERATE_AUTHORIZATION_TOKEN({
        expiration: '',
        requestHeaders: {
          'user-agent': headers['user-agent'],
        } as any,
        data: {
          accountId: data.accountId,
          propertyId: body.propertyId,
          branchId: body.branchId,
        },
      });

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: STATUS_CODE.HAS_DATA,
        data: {
          authToken: authorizationToken,
        },
      });
    } catch (error) {
      console.log(error);
      return ResponseHandlerService({
        success: false,
        httpCode: HttpStatus.INTERNAL_SERVER_ERROR,
        statusCode: STATUS_CODE.INTERNAL_SERVER_ERROR,
        message: 'Unable to process your data',
        errorDetails: error,
      });
    }
  }
}

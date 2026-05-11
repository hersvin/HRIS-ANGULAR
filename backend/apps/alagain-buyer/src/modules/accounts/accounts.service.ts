import { HttpStatus, Injectable } from '@nestjs/common';
import { FetchAccountInformationDTO } from './dto';
import {
  IResponseHandlerParams,
  ResponseHandlerService,
  KDCAccounts,
  STATUS_CODE,
  CODE_GENERATOR,
  KDCVerificationLogs,
  PASSWORD_HASHER,
  CODE_COUNT,
  NodeRSAEncryptService,
  VERIFICATION_TOKEN_DATA,
  NodeRSADecryptService,
  IVerificationTokenData,
  VERIFICATION_TOKEN_IS_VALID,
  GENERATE_AUTHORIZATION_TOKEN,
  PASSWORD_MATCHED,
  ALGNAccounts,
  ALGNVerificationLogs,
  IAuthorizationTokenData,
} from 'apps/hc-be-common';
import { ReturnModelType } from '@typegoose/typegoose';
import { InjectModel } from 'nestjs-typegoose';
import { isEmpty } from 'lodash';
import axios from 'axios';
import { isEmail } from 'class-validator';

const Recipient = require('mailersend').Recipient;
const EmailParams = require('mailersend').EmailParams;
const MailerSend = require('mailersend');

@Injectable()
export class AccountsService {
  constructor(@InjectModel(ALGNAccounts) private readonly accounts: ReturnModelType<typeof ALGNAccounts>) {}

  public async fetch(data: IAuthorizationTokenData): Promise<IResponseHandlerParams> {
    try {
      const account = await this.account(data.accountId);
      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: STATUS_CODE.HAS_DATA,
        data: account,
      });
    } catch (error) {
      return ResponseHandlerService({
        success: false,
        httpCode: HttpStatus.INTERNAL_SERVER_ERROR,
        statusCode: STATUS_CODE.INTERNAL_SERVER_ERROR,
        message: 'Unable to process your data',
        errorDetails: error,
      });
    }
  }

  public async account(accountId: string): Promise<any> {
    const account = await this.accounts.findOne({ _id: accountId });
    const accountJSON = account.toJSON();
    delete accountJSON.password;
    return {
      account: accountJSON,
    };
  }
}

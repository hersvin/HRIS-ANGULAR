import { HttpStatus, Injectable } from '@nestjs/common';
import { FetchAccountInformationDTO } from './dto';
import {
  IResponseHandlerParams,
  ResponseHandlerService,
  STATUS_CODE,
  NodeRSADecryptService,
  ALGNAccounts,
  IAuthorizationToken,
} from 'apps/hc-be-common';
import { ReturnModelType } from '@typegoose/typegoose';
import { InjectModel } from 'nestjs-typegoose';

const Recipient = require('mailersend').Recipient;
const EmailParams = require('mailersend').EmailParams;
const MailerSend = require('mailersend');

@Injectable()
export class AccountsService {
  constructor(@InjectModel(ALGNAccounts) private readonly accounts: ReturnModelType<typeof ALGNAccounts>) {}

  public async fetchInformation(body: FetchAccountInformationDTO): Promise<IResponseHandlerParams> {
    try {
      const decoded = NodeRSADecryptService(body.token) as IAuthorizationToken;
      console.log(decoded.data);
      const account = await this.account(decoded.data.accountId);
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

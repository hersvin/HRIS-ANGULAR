import { HttpStatus, Injectable } from '@nestjs/common';
import {
  IResponseHandlerParams,
  ResponseHandlerService,
  STATUS_CODE,
  AOTAccounts,
  AOTVerificationLogs,
  AOTAcademics,
  IAuthToken,
} from 'apps/hc-be-common';
import { ReturnModelType } from '@typegoose/typegoose';
import { InjectModel } from 'nestjs-typegoose';
import axios from 'axios';

const Recipient = require('mailersend').Recipient;
const EmailParams = require('mailersend').EmailParams;
const MailerSend = require('mailersend');

@Injectable()
export class AccountsService {
  constructor(
    @InjectModel(AOTAccounts) private readonly accounts: ReturnModelType<typeof AOTAccounts>,
    @InjectModel(AOTAcademics) private readonly academics: ReturnModelType<typeof AOTAcademics>,
    @InjectModel(AOTVerificationLogs) private readonly verificationLogs: ReturnModelType<typeof AOTVerificationLogs>,
  ) {}

  public async fetchAccount(authToken: IAuthToken): Promise<IResponseHandlerParams> {
    try {
      const accountInfo = await this.fetchAccountInfoById(accountId);
      // console.log('accountInfo ', accountInfo, accountId);
      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: STATUS_CODE.HAS_DATA,
        data: accountInfo,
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

  public sendMail = async (subject: any, to: any, from: any, dynamic_template_data: any, template_id: string) => {
    const data = {
      personalizations: [
        {
          to: [
            // {
            //   email: 'alicantemae09@gmail.com',
            //   name: 'John Mark',
            // },
            to,
          ],
          dynamic_template_data,
          // {
          //   fullname: 'John Mark',
          //   actionUrl: 'https://wyntap.com',
          // },
          subject,
        },
      ],
      from,
      // {
      //   email: 'noreply@wyntap.com',
      //   name: 'WYNTAP - Merchant Registration',
      // },
      template_id,
    };

    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer`,
    };

    return await axios
      .post('https://api.sendgrid.com/v3/mail/send', data, {
        headers: headers,
      })
      .then((e: any) => {
        return e.res;
      })
      .catch((error) => {
        return error;
      });
  };

  private async fetchAccountInfoById(accountId: string): Promise<{ account: AOTAccounts }> {
    try {
      const account = await this.accounts.findOne({
        _id: accountId,
      });

      const accountInfo = account.toJSON();
      delete accountInfo.password;
      return {
        account: accountInfo,
      };
    } catch (error) {
      console.log(error);
      return null;
    }
  }
}

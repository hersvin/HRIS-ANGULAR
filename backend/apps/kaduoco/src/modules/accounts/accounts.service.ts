import { HttpStatus, Injectable } from '@nestjs/common';
import { CreateAccountDTO, LoginAccountDTO, LoginWithFacebookAccountDTO, VerifyRegisteredEmailAddressAccountDTO } from './dto';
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
} from 'apps/hc-be-common';
import { ReturnModelType } from '@typegoose/typegoose';
import { InjectModel } from 'nestjs-typegoose';
import { isEmpty } from 'lodash';
import axios from 'axios';

const Recipient = require('mailersend').Recipient;
const EmailParams = require('mailersend').EmailParams;
const MailerSend = require('mailersend');

@Injectable()
export class AccountsService {
  constructor(
    @InjectModel(KDCAccounts) private readonly accounts: ReturnModelType<typeof KDCAccounts>,
    @InjectModel(KDCVerificationLogs) private readonly verificationLogs: ReturnModelType<typeof KDCVerificationLogs>,
  ) {}

  public async create(body: CreateAccountDTO): Promise<IResponseHandlerParams> {
    try {
      // Check if email is already exists
      const isEmailExist = await this.accounts.findOne({
        'emailAddresses.value': body.emailAddress,
      });

      // console.log('isEmailExist', isEmailExist);

      if (!isEmpty(isEmailExist)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.CONFLICT,
          statusCode: STATUS_CODE.ALREADY_EXISTS,
          message: 'Email address is already exists',
        });
      }

      // Create account
      const hashedPassword = await PASSWORD_HASHER(body.password);
      const idCode = await this.generateIdCode(body.idName);

      const createdAccount = await this.accounts.create({
        firstName: body.firstName,
        lastName: body.lastName,
        gender: body.gender,
        emailAddresses: [
          {
            verified: false,
            primary: true,
            value: body.emailAddress,
          },
        ],
        idName: body.idName,
        idCode: idCode,
        password: hashedPassword,
        profilePhoto: 'default.png',
        provider: body.source,
        verified: false,
        facebookId: null,
        tags: [],
        sockets: [],
      });

      // Generate verification
      const fullName = `${body.firstName} ${body.lastName}`;
      const verificationCode = CODE_GENERATOR(CODE_COUNT);

      // Generate verification token
      const verificationToken = NodeRSAEncryptService(
        VERIFICATION_TOKEN_DATA({
          code: verificationCode,
          type: 'email',
          purpose: 'signup',
          accountId: createdAccount._id,
          value: body.emailAddress,
          fullName: fullName,
        }),
      );

      // Save verification token
      await this.verificationLogs.create({
        accountId: createdAccount._id,
        token: verificationToken,
      });

      console.log('createdAccount ', createdAccount, 'verificationCode: ', verificationCode);

      // Setup MailerSend
      const mailerSend = new MailerSend({
        api_key: process.env.MAILERSEND_API_TOKEN,
      });
      const recipients = [new Recipient(body.emailAddress, fullName)];
      const mailerSendParams = new EmailParams()
        .setFrom('noreply@kaduoco.com')
        .setFromName('Kaduoco')
        .setRecipients(recipients)
        .setReplyTo('kaduoco@gmail.com')
        .setReplyToName('Kaduoco Team');

      // Send email verification
      const sendEmailVerificationParams = mailerSendParams;
      sendEmailVerificationParams
        .setTemplateId(process.env.MAILERSEND_EMAIL_VERIFICATION_TEMPLATE_ID)
        .setVariables([
          {
            email: body.emailAddress,
            substitutions: [
              {
                var: 'code',
                value: verificationCode,
              },
              {
                var: 'fullname',
                value: fullName,
              },
            ],
          },
        ])
        .setSubject('You email verification code');
      // mailerSend.send(sendEmailVerificationParams); // disable for now para makatipid

      // Send welcome email
      const sendWelcomeParams = mailerSendParams;
      sendWelcomeParams
        .setTemplateId(process.env.MAILERSEND_WELCOME_TEMPLATE_ID)
        .setVariables([
          {
            email: body.emailAddress,
            substitutions: [
              {
                var: 'fullname',
                value: fullName,
              },
            ],
          },
        ])
        .setSubject('Welcome to Kaduoco');
      // mailerSend.send(sendWelcomeParams); // disable for now para makatipid

      console.log(
        JSON.stringify({
          emailAddress: body.emailAddress,
          verificationToken: verificationToken,
        }),
      );

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.CREATED,
        statusCode: STATUS_CODE.DATA_CREATED,
        message: 'Account was created',
        data: {
          emailAddress: body.emailAddress,
          verificationToken: verificationToken,
        },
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

  public async verifyRegisteredEmailAddress(body: VerifyRegisteredEmailAddressAccountDTO): Promise<IResponseHandlerParams> {
    try {
      const decryptedToken = NodeRSADecryptService(body.verificationToken) as IVerificationTokenData;

      if (isEmpty(decryptedToken)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.EXPECTATION_FAILED,
          statusCode: STATUS_CODE.REQUEST_DENIED,
          message: 'Unauthorized verification token',
        });
      }

      console.log('decryptedToken ', decryptedToken);

      // Check if token is valid
      if (body.code !== decryptedToken.code) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.EXPECTATION_FAILED,
          statusCode: STATUS_CODE.REQUEST_DENIED,
          message: 'Invalid verification code. Please check again',
        });
      }

      // Check if token is in right purpose
      if (decryptedToken.purpose !== 'signup') {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.EXPECTATION_FAILED,
          statusCode: STATUS_CODE.REQUEST_DENIED,
          message: 'Unauthorized verification token',
        });
      }

      // Get token in `verification-logs` collection
      const verificationTokenInVerifLogs = await this.verificationLogs.findOne({
        accountId: decryptedToken.accountId,
        token: body.verificationToken,
      });
      if (isEmpty(verificationTokenInVerifLogs)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.EXPECTATION_FAILED,
          statusCode: STATUS_CODE.REQUEST_DENIED,
          message: 'Unauthorized verification token',
        });
      }
      const decryptedTokenInVerifLogs = NodeRSADecryptService(verificationTokenInVerifLogs.token) as IVerificationTokenData;

      // Check if token data is valid
      if (!VERIFICATION_TOKEN_IS_VALID(decryptedTokenInVerifLogs, decryptedToken)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.EXPECTATION_FAILED,
          statusCode: STATUS_CODE.REQUEST_DENIED,
          message: 'Invalid token data',
        });
      }

      // update unverified email address
      await this.accounts.findOneAndUpdate(
        {
          _id: decryptedToken.accountId,
          'emailAddresses.value': decryptedToken.value,
        },
        {
          $set: {
            'emailAddresses.$.verified': true,
          },
        },
      );

      // Delete verification logs
      await this.verificationLogs.deleteOne({
        accountId: decryptedToken.accountId,
        token: body.verificationToken,
      });

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: STATUS_CODE.ACCOUNT_VERIFIED,
        message: 'Successfully verified',
        data: {
          // Todo: give the authorization token
        },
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

  public async login(body: LoginAccountDTO, request: Request): Promise<IResponseHandlerParams> {
    try {
      // const mailersend = new MailerSend({
      //   api_key: process.env.MAILERSEND_API_TOKEN,
      // });

      // const recipients = [new Recipient('kaduoco@gmail.com', 'John Mark Alicante')];

      // const emailParams = new EmailParams()
      //   .setFrom('notification@kaduoco.com')
      //   .setFromName('Email Verification')
      //   .setRecipients(recipients)
      //   .setReplyTo('app@kaduoco.com')
      //   .setReplyToName('Support')
      //   .setTemplateId('pr9084zv86vgw63d')
      //   .setVariables([
      //     {
      //       email: 'kaduoco@gmail.com',
      //       substitutions: [
      //         {
      //           var: 'account.email',
      //           value: 'ricks@gmail.com',
      //         },
      //         {
      //           var: 'account.code',
      //           value: '000000',
      //         },
      //         {
      //           var: 'account.name',
      //           value: 'Johny Bravo',
      //         },
      //         {
      //           var: 'support_email',
      //           value: 'support@kaduoco.com',
      //         },
      //       ],
      //     },
      //   ])
      //   .setSubject('Kaduoco email verification');
      // // .setHtml('This is the HTML content')
      // // .setText('This is the text content');

      // mailersend.send(emailParams);

      // console.log('mailersend ', mailersend);

      // const sendEmail = await this.sendMail(
      //   'Welcome to Kaduoco',
      //   {
      //     email: 'alicantemae09@gmail.com',
      //     name: 'Ricky Micheal Oliva',
      //   },
      //   {
      //     email: 'noreply@kaduoco.com',
      //     name: 'Welcome to Kaduoco',
      //   },
      //   {
      //     fullname: 'John Mark Alicante',
      //   },
      //   'd-31b81d754af94794b7854d27ab820d99',
      // );

      // console.log('sendEmail', sendEmail);

      const account = await this.accounts.findOne({
        'emailAddresses.value': body.emailAddress,
      });

      if (isEmpty(account)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.NOT_FOUND,
          statusCode: STATUS_CODE.NOT_FOUND,
          message: 'Incorrect email address or password',
        });
      }

      // Check if password is matched
      const passwordMatched = await PASSWORD_MATCHED(body.password, account.password);
      if (!passwordMatched) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.NOT_ACCEPTABLE,
          statusCode: STATUS_CODE.REQUEST_DENIED,
          message: 'Password does not matched',
        });
      }

      // const authToken = GENERATE_AUTHORIZATION_TOKEN({
      //   expiration: '',
      //   requestHeaders: request.headers,
      //   data: {
      //     accountId: account._id,
      //   },
      // });

      const accountInfo = await this.fetchAccountInfoById(account._id);

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: STATUS_CODE.HAS_DATA,
        data: accountInfo,
        // data: {
        //   // authToken, // Todo: give the authorization token
        //   accountInfo: accountInfo,
        // },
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

  public async loginWithFacebook(body: LoginWithFacebookAccountDTO, request: Request): Promise<any> {
    try {
      // const account = await this.accounts.findOne({
      //   'emailAddresses.value': body.emailAddress,
      // });

      // if (isEmpty(account)) {
      //   return ResponseHandlerService({
      //     success: false,
      //     httpCode: HttpStatus.NOT_FOUND,
      //     statusCode: STATUS_CODE.NOT_FOUND,
      //     message: 'Incorrect email address or password',
      //   });
      // }

      // // Check if password is matched
      // const passwordMatched = await PASSWORD_MATCHED(body.password, account.password);
      // if (!passwordMatched) {
      //   return ResponseHandlerService({
      //     success: false,
      //     httpCode: HttpStatus.NOT_ACCEPTABLE,
      //     statusCode: STATUS_CODE.REQUEST_DENIED,
      //     message: 'Password does not matched',
      //   });
      // }

      // const composeAuthorizationToken = GENERATE_AUTHORIZATION_TOKEN({
      //   expiration: '',
      //   requestHeaders: request.headers,
      //   data: {
      //     accountId: account._id,
      //   },
      // });
      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: STATUS_CODE.HAS_DATA,
        data: {
          // composeAuthorizationToken,
          // Todo: give the authorization token
        },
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

  public async fetchAccount(accountId: string): Promise<IResponseHandlerParams> {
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

  public async fetchByUsernameOrName(query: string): Promise<IResponseHandlerParams> {
    try {
      const searchQuery = { $regex: new RegExp(query, 'i') };

      const accounts = await this.accounts
        .find(
          {
            $or: [{ idName: searchQuery }, { idCode: searchQuery }, { firstName: searchQuery }, { lastName: searchQuery }],
          },
          '_id idCode idName firstName lastName profilePhoto',
        )
        .limit(10);

      if (isEmpty(accounts)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.NOT_FOUND,
          statusCode: STATUS_CODE.NOT_FOUND,
          message: `No result(s) found`,
        });
      }

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: STATUS_CODE.HAS_DATA,
        data: accounts,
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

  public async generateIdCode(idName: string): Promise<string> {
    try {
      const idCode = Math.floor(1000 + Math.random() * 9000); // generate 4 digit e.g: 1234
      const account = await this.accounts.findOne({
        idName: idName,
        idCode: idCode,
      });
      if (isEmpty(account)) {
        return idCode.toString();
      } else {
        return await this.generateIdCode(idName);
      }
    } catch (error) {
      console.log('generateIdCode ', error);
    }
  }

  private async fetchAccountInfoById(accountId: string): Promise<{ account: KDCAccounts }> {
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

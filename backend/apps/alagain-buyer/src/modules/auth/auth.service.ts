import { HttpStatus, Injectable } from '@nestjs/common';
import { CreateAccountDTO, LoginAccountDTO, LoginWithFacebookAccountDTO, VerifyRegisteredEmailAddressAccountDTO } from './dto';
import {
  IResponseHandlerParams,
  ResponseHandlerService,
  STATUS_CODE,
  CODE_GENERATOR,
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
  ALGNProperties,
  ALGNBranches,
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
export class AuthService {
  constructor(
    @InjectModel(ALGNAccounts) private readonly accounts: ReturnModelType<typeof ALGNAccounts>,
    @InjectModel(ALGNProperties) private readonly properties: ReturnModelType<typeof ALGNProperties>,
    @InjectModel(ALGNVerificationLogs) private readonly verificationLogs: ReturnModelType<typeof ALGNVerificationLogs>,
  ) {}

  public async login(body: LoginAccountDTO, request: Request): Promise<IResponseHandlerParams> {
    try {
      const account = await this.accounts.findOne({
        $or: [{ 'emailAddresses.value': body.contact }, { 'contactNumbers.value': body.contact }],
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

      const objectAccount = account.toJSON();
      delete objectAccount.password;

      let defaultPropertyId = '';
      let defaultBranchId = '';
      const properties = await this.properties
        .find({ 'members.id': objectAccount._id }, { members: 0 })
        .populate([
          {
            path: 'branches',
            model: ALGNBranches,
            options: { sort: { createdAt: -1 } },
          },
        ])
        .lean();

      // const heads = await this.messagesHeads
      //   .find({
      //     'members.account': { $in: [accountId] },
      //   })
      //   .populate([
      //     {
      //       path: 'creator',
      //       model: KDCAccounts,
      //       select: '_id firstName lastName',
      //     },
      //   ])
      //   .populate([
      //     {
      //       path: 'members.account',
      //       model: KDCAccounts,
      //       select: '_id firstName lastName',
      //     },
      //   ])
      //   .populate([
      //     {
      //       path: 'conversation',
      //       model: KDCMessagesConversations,
      //       options: { sort: { createdAt: -1 } },
      //       select: 'text image account createdAt updatedAt',
      //     },
      //   ])
      //   .lean()
      //   .limit(10);

      if (!isEmpty(properties)) {
        const property = properties[0];
        defaultPropertyId = property.id;
        defaultBranchId = property.branches.length > 0 ? property.branches[0]._id : null;
      }

      // const branches = await this.branches.find({ propertyId: defaultProperty.id }, { members: 0 });
      //   if (!isEmpty(branches)) {
      //     defaultPropertyId = properties[0].id;
      //   }
      // let defaultBranchId = branches.find((p) => p.default).id;
      console.log('request.headers ', request.headers);
      const composeAuthorizationToken = GENERATE_AUTHORIZATION_TOKEN({
        expiration: '',
        requestHeaders: {
          'user-agent': request.headers['user-agent'],
        } as any,
        data: {
          accountId: account._id,
          propertyId: defaultPropertyId,
          ...(defaultBranchId
            ? {
                branchId: defaultBranchId,
              }
            : null),
        },
      });
      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: STATUS_CODE.HAS_DATA,
        data: {
          authToken: composeAuthorizationToken, // Buffer.from(composeAuthorizationToken).toString('base64'),
          account: objectAccount,
          properties,
          // branches,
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

  public async create(body: CreateAccountDTO): Promise<IResponseHandlerParams> {
    try {
      // Check if email is already exists
      const isEmailExist = await this.accounts.findOne({
        $or: [{ 'emailAddresses.value': body.contact }, { 'contactNumbers.value': body.contact }],
      });

      if (!isEmpty(isEmailExist)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.CONFLICT,
          statusCode: STATUS_CODE.ALREADY_EXISTS,
          message: 'Email address is already exists',
        });
      }

      let contact = {};
      if (isEmail(body.contact)) {
        contact = {
          emailAddresses: [
            {
              verified: false,
              primary: true,
              value: body.contact,
            },
          ],
        };
      } else {
        contact = {
          contactNumbers: [
            {
              verified: false,
              primary: true,
              value: body.contact,
            },
          ],
        };
      }

      // Create account
      const hashedPassword = await PASSWORD_HASHER(body.password);
      const createdAccount = await this.accounts.create({
        firstName: body.firstName,
        lastName: body.lastName,
        ...contact,
        password: hashedPassword,
        profilePhoto: 'default.png',
        verified: false,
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
          value: body.contact,
          fullName: fullName,
        }),
      );

      // Save verification token
      await this.verificationLogs.create({
        accountId: createdAccount._id,
        token: verificationToken,
      });

      console.log('createdAccount ', createdAccount, 'verificationCode: ', verificationCode, verificationToken);

      // Setup MailerSend
      // const mailerSend = new MailerSend({
      //   api_key: process.env.MAILERSEND_API_TOKEN,
      // });
      // const recipients = [new Recipient(body.emailAddress, fullName)];
      // const mailerSendParams = new EmailParams()
      //   .setFrom('noreply@kaduoco.com')
      //   .setFromName('Kaduoco')
      //   .setRecipients(recipients)
      //   .setReplyTo('kaduoco@gmail.com')
      //   .setReplyToName('Kaduoco Team');

      // // Send email verification
      // const sendEmailVerificationParams = mailerSendParams;
      // sendEmailVerificationParams
      //   .setTemplateId(process.env.MAILERSEND_EMAIL_VERIFICATION_TEMPLATE_ID)
      //   .setVariables([
      //     {
      //       email: body.emailAddress,
      //       substitutions: [
      //         {
      //           var: 'code',
      //           value: verificationCode,
      //         },
      //         {
      //           var: 'fullname',
      //           value: fullName,
      //         },
      //       ],
      //     },
      //   ])
      //   .setSubject('You email verification code');
      // // mailerSend.send(sendEmailVerificationParams); // disable for now para makatipid

      // // Send welcome email
      // const sendWelcomeParams = mailerSendParams;
      // sendWelcomeParams
      //   .setTemplateId(process.env.MAILERSEND_WELCOME_TEMPLATE_ID)
      //   .setVariables([
      //     {
      //       email: body.emailAddress,
      //       substitutions: [
      //         {
      //           var: 'fullname',
      //           value: fullName,
      //         },
      //       ],
      //     },
      //   ])
      //   .setSubject('Welcome to Kaduoco');
      // // mailerSend.send(sendWelcomeParams); // disable for now para makatipid

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.CREATED,
        statusCode: STATUS_CODE.DATA_CREATED,
        message: 'Account was created',
        data: {
          emailAddress: body.contact,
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

  // public async verifyRegisteredEmailAddress(body: VerifyRegisteredEmailAddressAccountDTO): Promise<IResponseHandlerParams> {
  //   try {
  //     const decryptedToken = NodeRSADecryptService(body.verificationToken) as IVerificationTokenData;

  //     if (isEmpty(decryptedToken)) {
  //       return ResponseHandlerService({
  //         success: false,
  //         httpCode: HttpStatus.EXPECTATION_FAILED,
  //         statusCode: STATUS_CODE.REQUEST_DENIED,
  //         message: 'Unauthorized verification token',
  //       });
  //     }

  //     console.log('decryptedToken ', decryptedToken);

  //     // Check if token is valid
  //     if (body.code !== decryptedToken.code) {
  //       return ResponseHandlerService({
  //         success: false,
  //         httpCode: HttpStatus.EXPECTATION_FAILED,
  //         statusCode: STATUS_CODE.REQUEST_DENIED,
  //         message: 'Invalid verification code. Please check again',
  //       });
  //     }

  //     // Check if token is in right purpose
  //     if (decryptedToken.purpose !== 'signup') {
  //       return ResponseHandlerService({
  //         success: false,
  //         httpCode: HttpStatus.EXPECTATION_FAILED,
  //         statusCode: STATUS_CODE.REQUEST_DENIED,
  //         message: 'Unauthorized verification token',
  //       });
  //     }

  //     // Get token in `verification-logs` collection
  //     const verificationTokenInVerifLogs = await this.verificationLogs.findOne({
  //       accountId: decryptedToken.accountId,
  //       token: body.verificationToken,
  //     });
  //     if (isEmpty(verificationTokenInVerifLogs)) {
  //       return ResponseHandlerService({
  //         success: false,
  //         httpCode: HttpStatus.EXPECTATION_FAILED,
  //         statusCode: STATUS_CODE.REQUEST_DENIED,
  //         message: 'Unauthorized verification token',
  //       });
  //     }
  //     const decryptedTokenInVerifLogs = NodeRSADecryptService(verificationTokenInVerifLogs.token) as IVerificationTokenData;

  //     // Check if token data is valid
  //     if (!VERIFICATION_TOKEN_IS_VALID(decryptedTokenInVerifLogs, decryptedToken)) {
  //       return ResponseHandlerService({
  //         success: false,
  //         httpCode: HttpStatus.EXPECTATION_FAILED,
  //         statusCode: STATUS_CODE.REQUEST_DENIED,
  //         message: 'Invalid token data',
  //       });
  //     }

  //     // update unverified email address
  //     await this.accounts.findOneAndUpdate(
  //       {
  //         _id: decryptedToken.accountId,
  //         'emailAddresses.value': decryptedToken.value,
  //       },
  //       {
  //         $set: {
  //           'emailAddresses.$.verified': true,
  //         },
  //       },
  //     );

  //     // Delete verification logs
  //     await this.verificationLogs.deleteOne({
  //       accountId: decryptedToken.accountId,
  //       token: body.verificationToken,
  //     });

  //     return ResponseHandlerService({
  //       success: true,
  //       httpCode: HttpStatus.OK,
  //       statusCode: STATUS_CODE.ACCOUNT_VERIFIED,
  //       message: 'Successfully verified',
  //       data: {
  //         // Todo: give the authorization token
  //       },
  //     });
  //   } catch (error) {
  //     return ResponseHandlerService({
  //       success: false,
  //       httpCode: HttpStatus.INTERNAL_SERVER_ERROR,
  //       statusCode: STATUS_CODE.INTERNAL_SERVER_ERROR,
  //       message: 'Unable to process your data',
  //       errorDetails: error,
  //     });
  //   }
  // }

  // public async loginWithFacebook(body: LoginWithFacebookAccountDTO, request: Request): Promise<any> {
  //   try {
  //     //
  //     // const account = await this.accounts.findOne({
  //     //   'emailAddresses.value': body.emailAddress,
  //     // });

  //     // if (isEmpty(account)) {
  //     //   return ResponseHandlerService({
  //     //     success: false,
  //     //     httpCode: HttpStatus.NOT_FOUND,
  //     //     statusCode: STATUS_CODE.NOT_FOUND,
  //     //     message: 'Incorrect email address or password',
  //     //   });
  //     // }

  //     // // Check if password is matched
  //     // const passwordMatched = await PASSWORD_MATCHED(body.password, account.password);
  //     // if (!passwordMatched) {
  //     //   return ResponseHandlerService({
  //     //     success: false,
  //     //     httpCode: HttpStatus.NOT_ACCEPTABLE,
  //     //     statusCode: STATUS_CODE.REQUEST_DENIED,
  //     //     message: 'Password does not matched',
  //     //   });
  //     // }

  //     // const composeAuthorizationToken = GENERATE_AUTHORIZATION_TOKEN({
  //     //   expiration: '',
  //     //   requestHeaders: request.headers,
  //     //   data: {
  //     //     accountId: account._id,
  //     //   },
  //     // });
  //     return ResponseHandlerService({
  //       success: true,
  //       httpCode: HttpStatus.OK,
  //       statusCode: STATUS_CODE.HAS_DATA,
  //       data: {
  //         // composeAuthorizationToken,
  //         // Todo: give the authorization token
  //       },
  //     });
  //   } catch (error) {
  //     return ResponseHandlerService({
  //       success: false,
  //       httpCode: HttpStatus.INTERNAL_SERVER_ERROR,
  //       statusCode: STATUS_CODE.INTERNAL_SERVER_ERROR,
  //       message: 'Unable to process your data',
  //       errorDetails: error,
  //     });
  //   }
  // }

  // public sendMail = async (subject: any, to: any, from: any, dynamic_template_data: any, template_id: string) => {
  //   const data = {
  //     personalizations: [
  //       {
  //         to: [
  //           // {
  //           //   email: 'alicantemae09@gmail.com',
  //           //   name: 'John Mark',
  //           // },
  //           to,
  //         ],
  //         dynamic_template_data,
  //         // {
  //         //   fullname: 'John Mark',
  //         //   actionUrl: 'https://wyntap.com',
  //         // },
  //         subject,
  //       },
  //     ],
  //     from,
  //     // {
  //     //   email: 'noreply@wyntap.com',
  //     //   name: 'WYNTAP - Merchant Registration',
  //     // },
  //     template_id,
  //   };

  //   const headers = {
  //     'Content-Type': 'application/json',
  //     Authorization: `Bearer`,
  //   };

  //   return await axios
  //     .post('https://api.sendgrid.com/v3/mail/send', data, {
  //       headers: headers,
  //     })
  //     .then((e: any) => {
  //       return e.res;
  //     })
  //     .catch((error) => {
  //       return error;
  //     });
  // };
}

import { isEmpty } from 'lodash';
import { SignInDTO, SignInConfirmInvitation, SignInProfileCompletion } from './dto/src/login.dto';
import { HttpStatus, Injectable } from '@nestjs/common';
import * as moment from 'moment';
import {
  Account,
  AccountCredential,
  AccountContact,
  IResponseHandlerParams,
  ResponseHandlerService,
  STATUS_CODE,
  NodeRSAEncryptService,
  NodeRSADecryptService,
  AccountSession,
  Organization,
  OrganizationOffice,
  Verification,
  SGSendMail,
  TContactType,
  PASSWORD_MATCHED,
  SEND_GRID_FROM_NAME,
  SEND_GRID_FROM_EMAIL,
  VERIFICATION_TOKEN_DATA,
  DEVICE_SESSION_TOKEN_DATA,
  IAuthTokenPayload,
  IAuthTokenDevice,
} from 'apps/hc-be-common';
import { RequestVerificationDTO, RegisterDTO, VerifyEmailOrMobileDTO, VerifyCodeDTO, ChangePasswordDTO } from './dto';
import { IAuthToken } from 'apps/hc-be-common/src/interfaces/src/auth-token.interface';
import { CODE_GENERATOR, CODE_COUNT, PASSWORD_HASHER } from 'apps/hc-be-common';

import { ReturnModelType } from '@typegoose/typegoose';
import { InjectModel } from 'nestjs-typegoose';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(Account) private readonly account: ReturnModelType<typeof Account>,
    @InjectModel(AccountContact) private readonly accountContact: ReturnModelType<typeof AccountContact>,
    @InjectModel(AccountCredential) private readonly accountCredential: ReturnModelType<typeof AccountCredential>,
    @InjectModel(AccountSession) private readonly accountSession: ReturnModelType<typeof AccountSession>,
    @InjectModel(Organization) private readonly organization: ReturnModelType<typeof Organization>,
    @InjectModel(OrganizationOffice) private readonly organizationOffice: ReturnModelType<typeof OrganizationOffice>,
    @InjectModel(Verification) private readonly verification: ReturnModelType<typeof Verification>,
  ) {}

  public async signUp(body: RegisterDTO): Promise<IResponseHandlerParams> {
    try {
      const isContactEmailExist = await this.accountContact.findOne(
        {
          value: body.emailAddress,
        },
        { value: 1 },
      );

      if (isContactEmailExist) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.CONFLICT,
          statusCode: STATUS_CODE.UNPROCESSABLE_DATA,
          message: `Email address is already exists`,
        });
      }
      const fullName = `${body.firstName} ${body.lastName}`;

      const hashedPassword = await PASSWORD_HASHER(body.password);

      const accountCredential = await this.accountCredential.create({
        password: hashedPassword,
      });

      const accountContact = await this.accountContact.insertMany([
        {
          ordinal: 'primary',
          value: body.emailAddress,
          type: 'email',
        },
      ]);

      const organizationOffice = await this.organizationOffice.insertMany({
        isDefault: true,
        isPrimary: true,
        isActive: true,
        name: `${body.organizationName} - Office`,
      });

      const organization = await this.organization.insertMany([
        {
          isDefault: true,
          isActive: true,
          name: body.organizationName,
          domain: body.organizationName.toLowerCase().replace(/ /g, '-'),
          totalMember: body.organizationMember,
          country: body.country,
          organizationOffice: organizationOffice,
        },
      ]);

      const account = await this.account.create({
        firstName: body.firstName,
        lastName: body.lastName,
        accountCredential: accountCredential,
        accountContact: accountContact,
        organization: organization,
      });

      console.log('account ', account);

      const verificationCode = CODE_GENERATOR(CODE_COUNT);

      const verificationToken = NodeRSAEncryptService(
        VERIFICATION_TOKEN_DATA({
          code: verificationCode,
          type: 'email',
          purpose: 'signup',
          accountId: account._id,
          value: body.emailAddress,
          fullName: fullName,
        }),
      );

      // Save verification code
      await this.verification.create({
        type: 'email',
        code: verificationCode,
        token: verificationToken,
        value: body.emailAddress,
        account: account._id,
        purpose: 'signup',
      });

      // Verification email
      await SGSendMail(
        [{ email: body.emailAddress, name: fullName }],
        {
          email: SEND_GRID_FROM_EMAIL,
          name: SEND_GRID_FROM_NAME,
        },
        {
          subject: 'Verify your email address',
          receiverName: fullName,
          code: verificationCode,
        },
        process.env.SENDGRID_SIGN_UP_VERIFICATION_TID,
      );

      // Welcome email
      await SGSendMail(
        [{ email: body.emailAddress, name: fullName }],
        {
          email: SEND_GRID_FROM_EMAIL,
          name: SEND_GRID_FROM_NAME,
        },
        {
          subject: 'Welcome to HR Clap',
          receiverName: fullName,
          organizationName: body.organizationName,
        },
        process.env.SENDGRID_SIGN_UP_WELCOME_TID,
      );

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: STATUS_CODE.ACCOUNT_PENDING_VERIFICATION,
        message: `We've successfully created your account. Please enter the verification code that was sent to your email address`,
        data: {
          token: verificationToken,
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

  public async verifySignUp(body: VerifyEmailOrMobileDTO): Promise<IResponseHandlerParams> {
    try {
      const decryptedToken = NodeRSADecryptService(body.token) as IVerification;

      if (!decryptedToken) {
        return ResponseHandlerService({
          success: true,
          httpCode: HttpStatus.UNAUTHORIZED,
          statusCode: STATUS_CODE.REQUEST_DENIED,
          message: `Invalid verification token`,
        });
      }

      const verification = await this.verification.findOne({
        code: body.code,
        account: decryptedToken.accountId,
        purpose: 'signup',
      });

      if (isEmpty(verification)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.UNAUTHORIZED,
          statusCode: STATUS_CODE.REQUEST_DENIED,
          message: 'Unable to verify your email address',
        });
      }

      if (body.code !== verification.code) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.UNAUTHORIZED,
          statusCode: STATUS_CODE.REQUEST_DENIED,
          message: 'Verification does not match. Please check and try again',
        });
      }

      // Update account and contact status
      await this.account.findOneAndUpdate({ _id: decryptedToken.accountId }, { status: 'verified' });
      await this.accountContact.findOneAndUpdate({ value: decryptedToken.value }, { status: 'verified' });

      // Delete verification in database
      await this.verification.deleteOne({ _id: verification._id });

      await SGSendMail(
        [{ email: decryptedToken.value, name: decryptedToken.fullName }],
        {
          email: SEND_GRID_FROM_EMAIL,
          name: SEND_GRID_FROM_NAME,
        },
        {
          subject: 'Successfully verified',
          receiverName: decryptedToken.fullName,
          emailAddress: decryptedToken.value,
        },
        process.env.SENDGRID_SIGN_UP_SUCCESS_VERIFICATION_TID,
      );

      // Set the account to verified
      await this.account.updateOne(
        {
          _id: decryptedToken.accountId,
        },
        { $set: { status: 'verified' } },
      );

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: STATUS_CODE.ACCOUNT_VERIFIED,
        message: `Email address has been verified successfully`,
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

  public async signIn(body: SignInDTO, userAgentSource: string): Promise<IResponseHandlerParams> {
    try {
      const accountContact = await this.accountContact.findOne({
        value: body.emailAddress,
      });

      if (isEmpty(accountContact)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.UNAUTHORIZED,
          statusCode: STATUS_CODE.REQUEST_DENIED,
          message: 'Account does not exists',
        });
      }

      console.log('body.preSignIn ', body.preSignIn, accountContact);

      // Employee was invited
      if (body.preSignIn) {
        const hasAccountCredential = await this.account.findOne({
          accountContact: accountContact._id,
        });

        console.log('accountCredential => ', hasAccountCredential, isEmpty(hasAccountCredential?.accountCredential));

        // Has a password
        if (!isEmpty(hasAccountCredential?.accountCredential)) {
          return ResponseHandlerService({
            success: true,
            httpCode: HttpStatus.OK,
            statusCode: STATUS_CODE.ACCOUNT_VERIFIED,
            message: `You're account is already setup. You can continue login with the email and password`,
          });
        }

        // Dont have a password
        if (isEmpty(hasAccountCredential?.accountCredential)) {
          const account = await this.account.findOne({
            accountContact: accountContact._id,
          });

          console.log('account ', account, {
            accountContact: accountContact._id,
          });

          const fullName = `${account.firstName} ${account.lastName}`;

          const verificationCode = CODE_GENERATOR(CODE_COUNT);

          const verificationToken = NodeRSAEncryptService(
            VERIFICATION_TOKEN_DATA({
              code: verificationCode,
              type: 'email',
              purpose: 'profile-completion',
              accountId: account._id,
              value: body.emailAddress,
              fullName: fullName,
            }),
          );

          return ResponseHandlerService({
            success: false,
            httpCode: HttpStatus.UNAUTHORIZED,
            statusCode: STATUS_CODE.ACCOUNT_PENDING_VERIFICATION,
            message: 'Account needs to complete',
            data: {
              token: verificationToken,
            },
          });
        }
      }

      console.log('here');
      const account = await this.account
        .findOne({
          accountContact: accountContact._id,
        })
        .populate([
          {
            path: 'organization',
            // match: { country: 'PHs' },
            populate: {
              path: 'organizationOffice',
            },
          },
          {
            path: 'accountContact',
          },
          {
            path: 'accountSession',
          },
          {
            path: 'accountPermission',
          },
          { path: 'accountCredential' },
        ]);

      console.log('account ', account);

      if (isEmpty(account)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.NOT_FOUND,
          statusCode: STATUS_CODE.NOT_FOUND,
          message: 'Unable to find the account. Please contact the support center',
        });
      }

      if (account.status === 'unverified') {
        // TODO: Send verification code
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.UNAUTHORIZED,
          statusCode: STATUS_CODE.ACCOUNT_PENDING_VERIFICATION,
          message: 'Account needs to verify',
        });
      }

      // Employee was invited
      if (isEmpty(account.accountCredential)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.UNAUTHORIZED,
          statusCode: STATUS_CODE.ACCOUNT_PENDING_VERIFICATION,
          message: 'Account needs to complete',
        });
      }
      console.log('body.password, account.accountCredential.password ', body.password, account.accountCredential.password);
      const isPasswordMatched = await PASSWORD_MATCHED(body.password, account.accountCredential.password);

      if (!isPasswordMatched) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.UNAUTHORIZED,
          statusCode: STATUS_CODE.REQUEST_DENIED,
          message: 'Email address or password does not matched',
        });
      }

      // await this.manageSession(account._id, source, token);

      const defaultOrganization = account.organization.find((organization) => organization.isDefault);

      const defaultOrganizationOffice = defaultOrganization.organizationOffice.find((organizationOffice) => organizationOffice.isDefault);

      const generatedXAuthToken = this.generatedXAuthToken({
        payload: {
          organizationId: defaultOrganization._id,
          organizationOfficeId: defaultOrganizationOffice._id,
          accountId: account._id,
        },
        deviceSource: userAgentSource,
      });

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.ACCEPTED,
        statusCode: STATUS_CODE.AUTHENTICATED,
        data: { token: generatedXAuthToken },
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

  private generatedXAuthToken(data: { payload: IAuthTokenPayload; deviceSource: string }): string {
    // Check if session  is exist in session db
    const expireAt = moment(new Date().toUTCString()).add({ days: 7 }).utc().toString();
    const tokenData: IAuthToken = {
      payload: {
        organizationId: data.payload.organizationId,
        organizationOfficeId: data.payload.organizationOfficeId,
        accountId: data.payload.accountId,
      },
      device: {
        source: data.deviceSource,
      },
      interval: {
        expireAt: expireAt,
      },
    };
    return NodeRSAEncryptService(DEVICE_SESSION_TOKEN_DATA(tokenData));
  }

  public async signInConfirmInvitation(body: SignInConfirmInvitation): Promise<IResponseHandlerParams> {
    try {
      console.log('body ', body);
      const verification = await this.verification.findOne({
        code: body.code,
      });

      console.log('verification ', verification);

      if (isEmpty(verification)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.UNAUTHORIZED,
          statusCode: STATUS_CODE.REQUEST_DENIED,
          message: 'Invalid confirmation code',
        });
      }

      const account = await this.account.findOne({
        _id: verification.account,
      });

      const fullName = `${account.firstName} ${account.lastName}`;

      const verificationCode = CODE_GENERATOR(CODE_COUNT);

      const verificationToken = NodeRSAEncryptService(
        VERIFICATION_TOKEN_DATA({
          code: verificationCode,
          type: 'email',
          purpose: 'profile-completion',
          accountId: account._id,
          value: verification.value,
          fullName: fullName,
        }),
      );

      // Save verification code
      await this.verification.create({
        type: 'email',
        purpose: 'profile-completion',
        code: verificationCode,
        token: verificationToken,
        value: verification.value,
        account: account._id,
      });

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: STATUS_CODE.ACCOUNT_PENDING_PROFILE_COMPLETION,
        data: {
          token: verificationToken,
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

  public async signInProfileCompletion(body: SignInProfileCompletion, userAgentSource: string): Promise<IResponseHandlerParams> {
    try {
      const decryptedToken = NodeRSADecryptService(body.token) as IVerification;

      await this.verification.deleteMany({
        account: decryptedToken.accountId,
      });

      await this.accountContact.updateOne(
        {
          value: decryptedToken.value,
        },
        {
          $set: { status: 'verified' },
        },
      );

      const hashedPassword = await PASSWORD_HASHER(body.password);
      const createAccountCredential = await this.accountCredential.create({
        password: hashedPassword,
      });

      await this.account.updateOne(
        {
          _id: decryptedToken.accountId,
        },
        {
          $set: { status: 'verified', accountCredential: createAccountCredential._id },
        },
      );

      const account = await this.account
        .findOne({
          _id: decryptedToken.accountId,
        })
        .populate([
          {
            path: 'organization',
            populate: {
              path: 'organizationOffice',
            },
          },
          {
            path: 'accountContact',
          },
          {
            path: 'accountSession',
          },
          {
            path: 'accountPermission',
          },
          { path: 'accountCredential' },
        ]);

      const defaultOrganization = account.organization.find((organization) => organization.isDefault);

      console.log('account ', account);
      const defaultOrganizationOffice = defaultOrganization.organizationOffice.find((organizationOffice) => organizationOffice.isDefault);

      const generatedXAuthToken = this.generatedXAuthToken({
        payload: {
          organizationId: defaultOrganization._id,
          organizationOfficeId: defaultOrganizationOffice._id,
          accountId: account._id,
        },
        deviceSource: userAgentSource,
      });

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.ACCEPTED,
        statusCode: STATUS_CODE.AUTHENTICATED,
        data: { token: generatedXAuthToken },
      });
    } catch (error) {
      console.log('error', error);
      return ResponseHandlerService({
        success: false,
        httpCode: HttpStatus.INTERNAL_SERVER_ERROR,
        statusCode: STATUS_CODE.INTERNAL_SERVER_ERROR,
        message: 'Unable to process your data',
        errorDetails: error,
      });
    }
  }

  public async requestPasswordResetCode(body: RequestVerificationDTO): Promise<IResponseHandlerParams> {
    try {
      const accountContact = await this.accountContact.findOne({
        value: body.value,
        ordinal: 'primary',
      });

      if (isEmpty(accountContact)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.NOT_FOUND,
          statusCode: STATUS_CODE.NOT_FOUND,
          message: `Contact does not exists`,
        });
      }

      const account = await this.account.findOne({
        accountContact: accountContact._id,
      });

      const verificationCode = CODE_GENERATOR(CODE_COUNT);

      const fullName = `${account.firstName} ${account.lastName}`;

      const verificationToken = NodeRSAEncryptService(
        VERIFICATION_TOKEN_DATA({
          code: verificationCode,
          type: 'email',
          purpose: 'password-reset-request-code',
          accountId: account._id,
          value: body.value,
          fullName: fullName,
        }),
      );

      // Save verification code
      await this.verification.create({
        type: 'email',
        code: verificationCode,
        token: verificationToken,
        value: body.value,
        account: account._id,
        purpose: 'password-reset-request-code',
      });

      await SGSendMail(
        [{ email: body.value, name: fullName }],
        {
          email: 'no-reply@hrclap.com',
          name: 'HR Clap Team',
        },
        {
          subject: 'Password Reset',
          receiverName: fullName,
          code: verificationCode,
        },
        process.env.SENDGRID_PASSWORD_RESET_REQUEST_VERIF_CODE_TID,
      );

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: STATUS_CODE.PASSWORD_RESET_PENDING_VERIFICATION,
        message: `We've sent a verification code to your email contact`,
        data: {
          token: verificationToken,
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

  public async verifyPasswordResetCode(body: VerifyCodeDTO): Promise<IResponseHandlerParams> {
    try {
      const decryptedToken = NodeRSADecryptService(body.token) as IVerification;

      if (!decryptedToken) {
        return ResponseHandlerService({
          success: true,
          httpCode: HttpStatus.UNAUTHORIZED,
          statusCode: STATUS_CODE.REQUEST_DENIED,
          message: `Invalid verification token`,
        });
      }

      console.log({ code: body.code, account: decryptedToken.accountId });
      const verification = await this.verification.findOne({
        code: body.code,
        account: decryptedToken.accountId,
        purpose: 'password-reset-verification',
      });

      if (isEmpty(verification)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.UNAUTHORIZED,
          statusCode: STATUS_CODE.REQUEST_DENIED,
          message: 'Unable to verify your email address',
        });
      }

      if (body.code !== verification.code) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.UNAUTHORIZED,
          statusCode: STATUS_CODE.REQUEST_DENIED,
          message: 'Verification does not match. Please check and try again',
        });
      }

      // Delete verification in database
      await this.verification.deleteOne({ _id: verification._id });

      // Create a verification TOKEN for change password
      const verificationCode = CODE_GENERATOR(CODE_COUNT);
      const verificationToken = NodeRSAEncryptService(
        VERIFICATION_TOKEN_DATA({
          code: verificationCode,
          type: 'email',
          purpose: 'password-reset-verify-code',
          accountId: decryptedToken.accountId,
          value: decryptedToken.value,
          fullName: decryptedToken.fullName,
        }),
      );

      // Save verification code
      await this.verification.create({
        type: 'email',
        code: verificationCode,
        token: verificationToken,
        value: decryptedToken.value,
        account: decryptedToken.accountId,
        purpose: 'change-password',
      });

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: STATUS_CODE.PASSWORD_RESET_VERIFIED,
        message: `Code has been verified. Please proceed now to change your password`,
        data: {
          token: verificationToken,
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

  public async changePassword(body: ChangePasswordDTO): Promise<IResponseHandlerParams> {
    try {
      const decryptedToken = NodeRSADecryptService(body.token) as IVerification;

      if (!decryptedToken) {
        return ResponseHandlerService({
          success: true,
          httpCode: HttpStatus.UNAUTHORIZED,
          statusCode: STATUS_CODE.REQUEST_DENIED,
          message: `Invalid change password token`,
        });
      }

      const verification = await this.verification.findOne({
        account: decryptedToken.accountId,
        purpose: 'change-password',
      });

      if (isEmpty(verification)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.UNAUTHORIZED,
          statusCode: STATUS_CODE.REQUEST_DENIED,
          message: 'Unable to process this operation. The payload is invalid',
        });
      }

      if (decryptedToken.code !== verification.code) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.UNAUTHORIZED,
          statusCode: STATUS_CODE.REQUEST_DENIED,
          message: 'Invalid token. Please check and try again',
        });
      }

      const account = await this.account
        .findOne(
          {
            _id: decryptedToken.accountId,
          },
          { accountCredential: 1 },
        )
        .populate([{ path: 'accountCredential' }]);

      const isPasswordMatched = await PASSWORD_MATCHED(body.password, account.accountCredential.password);

      if (isPasswordMatched) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.UNAUTHORIZED,
          statusCode: STATUS_CODE.REQUEST_DENIED,
          message: `Your password is too similar to your current password. Please try again with a password you haven't used before`,
        });
      }

      // Delete verification in database
      await this.verification.deleteOne({ _id: verification._id });

      const hashedPassword = await PASSWORD_HASHER(body.password);

      // Update password in database
      await this.accountCredential.updateOne(
        {
          _id: account.accountCredential._id,
        },
        {
          $set: {
            password: hashedPassword,
          },
        },
      );

      // Notify user after changing the password
      await SGSendMail(
        [{ email: decryptedToken.value, name: decryptedToken.fullName }],
        {
          email: SEND_GRID_FROM_EMAIL,
          name: SEND_GRID_FROM_NAME,
        },
        {
          subject: 'Password successfully changed',
          receiverName: decryptedToken.fullName,
          emailAddress: decryptedToken.value,
        },
        process.env.SENDGRID_PASSWORD_RESET_SUCCESS_TID,
      );

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: STATUS_CODE.PASSWORD_RESET_SUCCESS,
        message: `Password successfully changed`,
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

  public async getToken(): Promise<IResponseHandlerParams> {
    const token = NodeRSADecryptService(
      `i6D7czYIKy4uWDnWFlscZOQYndqzy+3OI7sUnjKzXPCksBUNJI3fPm7cY5TUcmeu3g6To8Fd0YQh2i8SFyw4rXz9+edsJfGCI8JGl1iyptjDXLUxxolA2CNiMKqI8Cf2a4pUZhhcaHCYUHBC8cNF9GgmqKZlk0O0BKttRbsCz9i1bbzIr6a1UYwSWA9bQYakIvNsYNcJ85nqNXL6UKtNPX1bdgmR+lz5AzkFxPMhwBCRO8VFxYet2e0Qi81L9f9SIoCjYE6OMINV33QgjumemMrP7mQ0Uzrf4HQ2JR4b/GQh+H+eLbfYfHROvnRKrPf59NoTdxnSdjeZMlPSlsKQuJ4inDLnOkUj6t9DNGeZp5k8ILlHP0ytFwP4HGxlnpWhzGFGSXnzVa2/R5FmnYXLj7QuYPBZhq42bQpvjraQafscDtQQs5K59ytZIVlopwKd+fpgN36aYhiXt/icjVRn+7DgTbcf0UfXfOieEkXwDBZZnKAVK7dSGvcGPHnrHfe0OfGWed5ew3JB77fTXMYPzp4iDTVZCmVCPsy5vEj4Mx+EnWNYf7+rdlbrmd4ETDPTcsJXVS96u19BtjxQ2ISOUV21wcZu2k+zsunVgbvB7PaDbs/0HvgG6hIKB3RldKkIfLhbxMVIjcAdGzhAvLcdRnAc3ZOQPK+Opsbo/zNKDs2XBnSyWXDT/oTK9SqoHVlF8rLbRBA4HACPwjkITdymhOqM8E6J1ajh1uwfuJdqDjDIBlChBzucNTNIfzOBNkw5`,
    );

    return ResponseHandlerService({
      success: true,
      httpCode: HttpStatus.CREATED,
      statusCode: STATUS_CODE.ACCOUNT_CREATED,
      message: 'Account has been created',
      data: token,
    });
  }
}

interface IVerification {
  code: string;
  type: TContactType;
  fullName: string;
  value: string;
  accountId: string;
}

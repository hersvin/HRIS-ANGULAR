import { HttpStatus, Injectable } from '@nestjs/common';
import {
  SSOAccount,
  SSOAccountContact,
  SSOAccountCredential,
  SSOOrganization,
  SSOTokenVerification,
  RecruitmentWorkspace,
  RecruitmentWorkspaceSpace,
  RecruitmentWorkspaceSpaceSpaceAssignedAccount,
} from 'apps/hrclap/common/databases';
import { RegisterDTO, SignInDTO, VerifyEmailDTO } from './dto';
import { NodeRSADecryptService, NodeRSAEncryptService, ResponseHandlerService } from 'apps/hrclap/common/services';
import { ActionStatus, CODE_COUNT } from 'apps/hrclap/common/constants';
import { IAuthTokenPayload, IResponseHandlerParams } from 'apps/hrclap/common/interfaces';
import { InjectModel } from 'nestjs-typegoose';
import { ReturnModelType } from '@typegoose/typegoose';
import { CODE_GENERATOR, GENERATE_AUTHORIZATION_TOKEN, PASSWORD_HASHER, PASSWORD_MATCHED, TOKEN_VERIFICATION_DATA } from 'apps/hrclap/common/utils';
import { isEmpty } from 'lodash';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(RecruitmentWorkspace) private readonly recruitmentWorkspace: ReturnModelType<typeof RecruitmentWorkspace>,
    @InjectModel(RecruitmentWorkspaceSpace) private readonly recruitmentWorkspaceSpace: ReturnModelType<typeof RecruitmentWorkspaceSpace>,
    @InjectModel(RecruitmentWorkspaceSpaceSpaceAssignedAccount)
    private readonly workspaceSpaceSpaceAssignedAccount: ReturnModelType<typeof RecruitmentWorkspaceSpaceSpaceAssignedAccount>,

    @InjectModel(SSOOrganization) private readonly organization: ReturnModelType<typeof SSOOrganization>,
    @InjectModel(SSOAccount) private readonly account: ReturnModelType<typeof SSOAccount>,
    @InjectModel(SSOAccountContact) private readonly accountContact: ReturnModelType<typeof SSOAccountContact>,
    @InjectModel(SSOAccountCredential) private readonly accountCredential: ReturnModelType<typeof SSOAccountCredential>,
    @InjectModel(SSOTokenVerification) private readonly tokenVerification: ReturnModelType<typeof SSOTokenVerification>,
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
          statusCode: ActionStatus.ALREADY_EXISTS,
          message: `Account is already exists`,
        });
      }
      /* Create organization */
      const organization = await this.organization.create({
        name: 'Untitled Organization',
      });

      /* Create a free trial plan */
      // TODO: it will come once everything is fine. Set the free trial as default plan

      /* Create workspace */
      const workspace = await this.recruitmentWorkspace.create({
        name: 'Untitled Workspace',
        organization: organization._id,
      });

      /* Create workspace -> Create space */
      const workspaceSpace = await this.recruitmentWorkspaceSpace.create({
        name: 'Untitled Space',
        workspace: workspace._id,
        organization: organization._id,
      });

      // /* Update workspace - Push the created space */
      // await this.recruitmentWorkspace.updateOne(
      //   {
      //     _id: workspace._id,
      //   },
      //   { $push: { workspaceSpace: workspaceSpace._id } },
      // );

      /* Create account */
      const account = await this.account.create({
        firstName: body.firstName,
        lastName: body.lastName,
        organization: organization._id,
      });

      /* Assign account to workspace and space */
      await this.workspaceSpaceSpaceAssignedAccount.create({
        default: true,
        organization: organization._id,
        account: account._id,
        workspace: workspace._id,
        workspaceSpace: workspaceSpace._id,
      });

      /* Create account -> Create credential */
      const hashedPassword = await PASSWORD_HASHER(body.password);
      await this.accountCredential.create({
        value: hashedPassword,
        account: account._id,
        organization: organization._id,
      });
      await this.accountContact.insertMany([
        {
          ordinal: 'primary',
          type: 'email',
          status: 'unverified',
          value: body.emailAddress,
          account: account._id,
          organization: organization._id,
        },
      ]);

      /* Create verification code */
      const fullName = `${body.firstName} ${body.lastName}`;
      const verificationCode = CODE_GENERATOR(CODE_COUNT);
      const verificationToken = NodeRSAEncryptService(
        TOKEN_VERIFICATION_DATA({
          code: verificationCode,
          type: 'email',
          purpose: 'signup',
          accountId: account._id,
          value: body.emailAddress,
          fullName: fullName,
        }),
      );

      /* Create verification code -> Save verification */
      await this.tokenVerification.create({
        type: 'email',
        code: verificationCode,
        token: verificationToken,
        value: body.emailAddress,
        purpose: 'signup',
        account: account._id,
        organization: organization._id,
      });

      /* Send email for the code verification */
      // TODO: waiting the sendgrid to approve the application

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: ActionStatus.PENDING_VERIFICATION,
        message: `We've successfully created your account. Please enter the verification code that was sent to your email address`,
        data: {
          token: verificationToken,
        },
      });
    } catch (error) {
      return ResponseHandlerService({
        success: false,
        httpCode: HttpStatus.INTERNAL_SERVER_ERROR,
        statusCode: ActionStatus.INTERNAL_SERVER_ERROR,
        message: 'Unable to process your data',
        errorDetails: error,
      });
    }
  }

  public async verifySignUp(body: VerifyEmailDTO): Promise<IResponseHandlerParams> {
    try {
      const decryptedToken = NodeRSADecryptService(body.token) as IAuthTokenPayload;
      console.log('decryptedToken', decryptedToken);

      if (isEmpty(decryptedToken)) {
        return ResponseHandlerService({
          success: true,
          httpCode: HttpStatus.UNAUTHORIZED,
          statusCode: ActionStatus.REQUEST_DENIED,
          message: `Invalid verification token`,
        });
      }

      const tokenVerification = await this.tokenVerification.findOne({
        code: body.code,
        account: decryptedToken.accountId,
        purpose: 'signup',
      });

      if (isEmpty(tokenVerification)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.UNAUTHORIZED,
          statusCode: ActionStatus.REQUEST_DENIED,
          message: 'Unable to verify your email address',
        });
      }

      if (body.code !== tokenVerification.code) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.UNAUTHORIZED,
          statusCode: ActionStatus.REQUEST_DENIED,
          message: 'Verification does not match. Please check and try again',
        });
      }

      /* Update account and contact status */
      await this.accountContact.updateOne(
        { account: decryptedToken.accountId, value: tokenVerification.value, organization: tokenVerification.organization },
        { status: 'verified' },
      );

      /* Delete token verification data after it is verified */
      await this.tokenVerification.deleteOne({ _id: tokenVerification._id });

      /* Send a welcome email for success email verification */
      // TODO: waiting the sendgrid to approve the application

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: ActionStatus.VERIFIED,
        message: `Email address has been verified successfully`,
      });
    } catch (error) {
      return ResponseHandlerService({
        success: false,
        httpCode: HttpStatus.INTERNAL_SERVER_ERROR,
        statusCode: ActionStatus.INTERNAL_SERVER_ERROR,
        message: 'Unable to process your data',
        errorDetails: error,
      });
    }
  }

  public async signIn(body: SignInDTO, headers: ParameterDecorator): Promise<IResponseHandlerParams> {
    try {
      // console.log(headers);
      // const host = headers['host'];
      // const userAgent = headers['user-agent'];
      // if (isEmpty(host) || isEmpty(userAgent)) {
      //   return ResponseHandlerService({
      //     success: false,
      //     httpCode: HttpStatus.UNAUTHORIZED,
      //     statusCode: ActionStatus.REQUEST_DENIED,
      //     message: 'Unable to process your request',
      //   });
      // }

      const accountContact = await this.accountContact.findOne({
        value: body.emailAddress,
        ordinal: 'primary',
        deleted: false,
      });

      if (isEmpty(accountContact)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.NOT_FOUND,
          statusCode: ActionStatus.NOT_FOUND,
          message: 'Account does not exists',
        });
      }

      if (accountContact.status === 'unverified') {
        // TODO: Send verification code
        return ResponseHandlerService({
          success: true,
          httpCode: HttpStatus.NOT_ACCEPTABLE,
          statusCode: ActionStatus.PENDING_VERIFICATION,
          // message: `We've successfully created your account. Please enter the verification code that was sent to your email address`,
          message: `Account is not yet verified`,
          // data: {
          //   token: 'verificationToken',
          // },
        });
      }

      /* Check password if exist */
      const accountCredential = await this.accountCredential.findOne({
        account: accountContact.account,
      });
      if (isEmpty(accountCredential)) {
        return ResponseHandlerService({
          success: true,
          httpCode: HttpStatus.OK,
          statusCode: ActionStatus.INTERNAL_SERVER_ERROR,
          message: 'Unable to process your account',
        });
      }

      const isPasswordMatched = await PASSWORD_MATCHED(body.password, accountCredential.value);

      if (!isPasswordMatched) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.UNAUTHORIZED,
          statusCode: ActionStatus.REQUEST_DENIED,
          message: 'Password does not matched',
        });
      }

      const workspaceSpaceSpaceAssignedAccount = await this.workspaceSpaceSpaceAssignedAccount.findOne({
        account: accountContact.account,
        default: true,
        deleted: false,
      });

      const generatedXAuthToken = GENERATE_AUTHORIZATION_TOKEN({
        payload: {
          organizationId: accountContact.organization as any,
          workspaceId: workspaceSpaceSpaceAssignedAccount.workspace as any,
          workspaceSpaceId: workspaceSpaceSpaceAssignedAccount.workspaceSpace as any,
          accountId: accountContact.account as any,
        },
        deviceSource: headers['user-agent'],
      });

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.ACCEPTED,
        statusCode: ActionStatus.AUTHENTICATED,
        data: { token: generatedXAuthToken },
      });
    } catch (error) {
      return ResponseHandlerService({
        success: false,
        httpCode: HttpStatus.INTERNAL_SERVER_ERROR,
        statusCode: ActionStatus.INTERNAL_SERVER_ERROR,
        message: 'Unable to process your data',
        errorDetails: error,
      });
    }
  }
}

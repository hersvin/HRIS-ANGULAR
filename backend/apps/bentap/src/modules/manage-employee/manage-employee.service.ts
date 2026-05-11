import {
  AccountInfo,
  AccountInfoContact,
  AccountInfoCredential,
  // AccountInfoRegistrationSource,
  // AccountInfoRegistrationSourceDocument,
  AccountInfoSession,
  CODE_COUNT,
  CODE_GENERATOR,
  IResponseHandlerParams,
  NodeRSAEncryptService,
  OrganizationInfo,
  OrganizationInfoOffice,
  ResponseHandlerService,
  SEND_GRID_FROM_EMAIL,
  SEND_GRID_FROM_NAME,
  STATUS_CODE,
  Verification,
  VERIFICATION_TOKEN_DATA,
} from 'apps/hc-be-common';
import { isEmpty } from 'lodash';
// import { InjectModel } from '@nestjs/mongoose';
import { SGSendMail } from 'apps/hc-be-common';
import { HttpStatus, Injectable } from '@nestjs/common';
import { CreateEmployeeDTO } from './dto/manage-employee.dto';
import { HeaderSessionDTO } from '../organization-info/dto/create-organization-info.dto';
import { ReturnModelType } from '@typegoose/typegoose';
import { InjectModel } from 'nestjs-typegoose';

@Injectable()
export class ManageEmployeeService {
  constructor(
    // @InjectModel(AccountInfo.name)
    // private readonly accountInfo: Model<AccountInfoDocument>,
    // @InjectModel(AccountInfoContact.name)
    // private readonly accountInfoContact: Model<AccountInfoContactDocument>,
    // @InjectModel(AccountInfoCredential.name)
    // private readonly accountInfoCredential: Model<AccountInfoCredentialDocument>,
    // @InjectModel(AccountInfoSession.name)
    // private readonly accountInfoSession: Model<AccountInfoSessionDocument>,
    // @InjectModel(OrganizationInfo.name)
    // private readonly organizationInfo: Model<OrganizationInfoDocument>,
    // @InjectModel(OrganizationInfoOffice.name)
    // private readonly organizationInfoOffice: Model<OrganizationInfoOfficeDocument>,
    // @InjectModel(Verification.name)
    // private readonly verification: Model<VerificationDocument>, // @InjectModel(AccountInfoRegistrationSource.name) // private readonly accountInfoRegistrationSource: Model<AccountInfoRegistrationSourceDocument>,
    @InjectModel(AccountInfo) private readonly accountInfo: ReturnModelType<typeof AccountInfo>,
    @InjectModel(AccountInfoContact) private readonly accountInfoContact: ReturnModelType<typeof AccountInfoContact>,
    @InjectModel(AccountInfoCredential) private readonly accountInfoCredential: ReturnModelType<typeof AccountInfoCredential>,
    @InjectModel(AccountInfoSession) private readonly accountInfoSession: ReturnModelType<typeof AccountInfoSession>,
    @InjectModel(OrganizationInfo) private readonly organizationInfo: ReturnModelType<typeof OrganizationInfo>,
    @InjectModel(OrganizationInfoOffice) private readonly organizationInfoOffice: ReturnModelType<typeof OrganizationInfoOffice>,
    @InjectModel(Verification) private readonly verification: ReturnModelType<typeof Verification>,
  ) {}

  public async create(body: CreateEmployeeDTO, headerSession: HeaderSessionDTO): Promise<IResponseHandlerParams> {
    try {
      // TODO: for organization office association
      const inviterAccountInfo = await this.accountInfo.findOne({
        _id: body.invitedById,
      });

      if (isEmpty(inviterAccountInfo)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.UNAUTHORIZED,
          statusCode: STATUS_CODE.UNPROCESSABLE_DATA,
          message: `Unknown inviter.`,
        });
      }

      const existingEmailAddresses: Array<string> = Array<string>();
      const nonExistingEmailAddresses: Array<string> = Array<string>();

      for await (const data of body.employees) {
        const isEmailAddressExist = await this.accountInfoContact.findOne(
          {
            value: data.emailAddress,
          },
          { value: 1 },
        );

        console.log('isEmailAddressExist ', isEmailAddressExist);
        /**
         * @isEmailAddressExist if email address is already exist dont proceed to creation
         * */

        if (isEmpty(isEmailAddressExist)) {
          const fullName = `${data.firstName} ${data.lastName}`;

          // Checking if associated organization of employee is associated to the person who added him
          const isOrganizationAssociated = await this.accountInfo.findOne(
            {
              _id: headerSession.accountInfoId,
              organizationInfo: body.organization.organizationInfoId,
            },
            { organizationInfo: 1 },
          );

          if (isEmpty(isOrganizationAssociated)) {
            return ResponseHandlerService({
              success: false,
              httpCode: HttpStatus.UNPROCESSABLE_ENTITY,
              statusCode: STATUS_CODE.UNPROCESSABLE_DATA,
              message: `Unable to process ${fullName}'s data. Cannot accept the associated organization.`,
            });
          }

          const organizationInfo = await this.organizationInfo.findOne({
            _id: body.organization.organizationInfoId,
          });

          if (organizationInfo) {
            const accountInfoContact = await this.accountInfoContact.insertMany([
              {
                ordinal: 'primary',
                value: data.emailAddress,
                type: 'email',
              },
            ]);

            const accountInfo = await this.accountInfo.create({
              firstName: data.firstName,
              lastName: data.lastName,
              accountInfoContact: accountInfoContact,
              organizationInfo: body.organization.organizationInfoId,
              // verification:
            });

            console.log('inviterAccountInfo ', JSON.stringify(inviterAccountInfo));

            const verificationCode = CODE_GENERATOR(CODE_COUNT);

            const verificationTokenData = VERIFICATION_TOKEN_DATA({
              code: verificationCode,
              type: 'email',
              purpose: 'profile-completion',
              accountInfoId: accountInfo._id,
              value: data.emailAddress,
              fullName: fullName,
            });
            const verificationToken = NodeRSAEncryptService(verificationTokenData);

            // Save verification code for profile completion
            await this.verification.create({
              type: 'email',
              code: verificationCode,
              token: verificationToken,
              value: data.emailAddress,
              accountInfo: accountInfo._id,
              purpose: 'profile-completion',
            });

            // Save registration source
            // await this.accountInfoRegistrationSource.create({
            //   registrationSource: 'invitation',
            //   invitedBy: body.invitedById,
            // });

            // Send invitation via email
            await SGSendMail(
              [{ email: data.emailAddress, name: fullName }],
              {
                email: SEND_GRID_FROM_EMAIL,
                name: SEND_GRID_FROM_NAME,
              },
              {
                receiverName: fullName,
                senderName: `${inviterAccountInfo.firstName} ${inviterAccountInfo.lastName}`,
                organizationName: organizationInfo.name,
                code: verificationCode,
                subject: 'You have been invited',
              },
              process.env.SENDGRID_EMP_INVITATION_TID,
            );
          } else {
            return ResponseHandlerService({
              success: false,
              httpCode: HttpStatus.UNPROCESSABLE_ENTITY,
              statusCode: STATUS_CODE.UNPROCESSABLE_DATA,
              message: `Unable to process ${fullName}'s data. Cannot find the associated Organization.`,
            });
          }

          nonExistingEmailAddresses.push(data.emailAddress);
        } else {
          existingEmailAddresses.push(data.emailAddress);
        }
      }

      let message = 'Invitation has been sent.';

      if (existingEmailAddresses.length > 0) {
        message = existingEmailAddresses.join(', ') + ` is already exists `;

        if (nonExistingEmailAddresses.length > 0) {
          message += nonExistingEmailAddresses.length > 0 ? `\n\n${nonExistingEmailAddresses.join(', ')} has been created` : ``;
          return ResponseHandlerService({
            success: true,
            httpCode: HttpStatus.CONFLICT,
            statusCode: STATUS_CODE.ACCOUNT_CREATED,
            message: message,
            data: {
              existingEmailAddresses,
            },
          });
        }

        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.CONFLICT,
          statusCode: STATUS_CODE.UNPROCESSABLE_DATA,
          message: message,
          data: {
            existingEmailAddresses,
          },
        });
      }

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: STATUS_CODE.ACCOUNT_CREATED,
        message: message,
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

  public async findAll(headerSession: HeaderSessionDTO): Promise<IResponseHandlerParams> {
    try {
      const accountInfoList = await this.accountInfo
        .find({}, { accountInfoPermissions: 0, accountInfoSession: 0, organizationInfo: 0, accountInfoCredential: 0 })
        .populate([
          {
            match: { ordinal: 'primary' },
            path: 'accountInfoContact',
          },
        ]);

      if (accountInfoList.length === 0) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.UNAUTHORIZED,
          statusCode: STATUS_CODE.REQUEST_DENIED,
          message: 'No results found',
        });
      }

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: STATUS_CODE.HAS_DATA,
        data: accountInfoList,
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

  // findOne(id: number) {
  //   return `This action returns a #${id} manageEmployee`;
  // }

  // update(id: number, updateManageEmployeeDto: UpdateManageEmployeeDto) {
  //   return `This action updates a #${id} manageEmployee`;
  // }

  // remove(id: number) {
  //   return `This action removes a #${id} manageEmployee`;
  // }
}

import {
  Account,
  AccountContact,
  AccountCredential,
  AccountSession,
  CODE_COUNT,
  CODE_GENERATOR,
  IResponseHandlerParams,
  NodeRSAEncryptService,
  Organization,
  OrganizationOffice,
  ResponseHandlerService,
  SEND_GRID_FROM_EMAIL,
  SEND_GRID_FROM_NAME,
  STATUS_CODE,
  Verification,
  VERIFICATION_TOKEN_DATA,
} from 'apps/hc-be-common';
import { isEmpty } from 'lodash';
import { SGSendMail } from 'apps/hc-be-common';
import { HttpStatus, Injectable } from '@nestjs/common';
import { CreateEmployeeDTO } from './dto/manage-employee.dto';
import { HeaderSessionDTO } from '../organization/dto/create-organization.dto';
import { ReturnModelType } from '@typegoose/typegoose';
import { InjectModel } from 'nestjs-typegoose';

@Injectable()
export class ManageEmployeeService {
  constructor(
    @InjectModel(Account) private readonly account: ReturnModelType<typeof Account>,
    @InjectModel(AccountContact) private readonly accountContact: ReturnModelType<typeof AccountContact>,
    @InjectModel(AccountCredential) private readonly accountCredential: ReturnModelType<typeof AccountCredential>,
    @InjectModel(AccountSession) private readonly accountSession: ReturnModelType<typeof AccountSession>,
    @InjectModel(Organization) private readonly organization: ReturnModelType<typeof Organization>,
    @InjectModel(OrganizationOffice) private readonly organizationOffice: ReturnModelType<typeof OrganizationOffice>,
    @InjectModel(Verification) private readonly verification: ReturnModelType<typeof Verification>,
  ) {}

  public async create(body: CreateEmployeeDTO, headerSession: HeaderSessionDTO): Promise<IResponseHandlerParams> {
    try {
      // TODO: for organization office association
      const inviterAccount = await this.account.findOne({
        _id: body.invitedById,
      });

      if (isEmpty(inviterAccount)) {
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
        const isEmailAddressExist = await this.accountContact.findOne(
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
          const isOrganizationAssociated = await this.account.findOne(
            {
              _id: headerSession.accountId,
              organization: body.organization.organizationId,
            },
            { organization: 1 },
          );

          if (isEmpty(isOrganizationAssociated)) {
            return ResponseHandlerService({
              success: false,
              httpCode: HttpStatus.UNPROCESSABLE_ENTITY,
              statusCode: STATUS_CODE.UNPROCESSABLE_DATA,
              message: `Unable to process ${fullName}'s data. Cannot accept the associated organization.`,
            });
          }

          const organization = await this.organization.findOne({
            _id: body.organization.organizationId,
          });

          if (organization) {
            const accountContact = await this.accountContact.insertMany([
              {
                ordinal: 'primary',
                value: data.emailAddress,
                type: 'email',
              },
            ]);

            const account = await this.account.create({
              firstName: data.firstName,
              lastName: data.lastName,
              accountContact: accountContact,
              organization: body.organization.organizationId,
              // verification:
            });

            console.log('inviterAccount ', JSON.stringify(inviterAccount));

            const verificationCode = CODE_GENERATOR(CODE_COUNT);

            const verificationTokenData = VERIFICATION_TOKEN_DATA({
              code: verificationCode,
              type: 'email',
              purpose: 'profile-completion',
              accountId: account._id,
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
              account: account._id,
              purpose: 'profile-completion',
            });

            // Save registration source
            // await this.accountRegistrationSource.create({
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
                senderName: `${inviterAccount.firstName} ${inviterAccount.lastName}`,
                organizationName: organization.name,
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
      const accountList = await this.account.find({}, { accountPermissions: 0, accountSession: 0, organization: 0, accountCredential: 0 }).populate([
        {
          match: { ordinal: 'primary' },
          path: 'accountContact',
        },
      ]);

      if (accountList.length === 0) {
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
        data: accountList,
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

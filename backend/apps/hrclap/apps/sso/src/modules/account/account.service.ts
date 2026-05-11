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
import { ResponseHandlerService } from 'apps/hrclap/common/services';
import { ActionStatus } from 'apps/hrclap/common/constants';
import { IAuthTokenPayload, IResponseHandlerParams } from 'apps/hrclap/common/interfaces';
import { InjectModel } from 'nestjs-typegoose';
import { ReturnModelType } from '@typegoose/typegoose';
import { isEmpty } from 'lodash';

@Injectable()
export class AccountService {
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

  public async accountInfo(tokenData: IAuthTokenPayload): Promise<IResponseHandlerParams> {
    try {
      const account = await this.account
        .findOne({
          _id: tokenData.accountId,
          organization: tokenData.organizationId,
          deleted: false,
        })
        .populate([
          {
            path: 'organization',
            model: SSOOrganization,
            // match: { country: 'PHs' },
            //  populate: {
            //    path: 'organizationOffice',
            //  },
          },
          // {
          //   path: 'accountContact',
          // },
          //  {
          //    path: 'accountSession',
          //  },
          //  {
          //    path: 'accountPermission',
          //  },
          //  { path: 'accountCredential' },
          // {
          //   path: 'recruitmentWorkspaceSpaceSpaceAssignedAccount',
          //   model: RecruitmentWorkspaceSpaceSpaceAssignedAccount,
          //   // options: { sort: { createdAt: -1 } },
          // },
        ]);

      // const workspaceSpaceSpaceAssignedAccount = await this.workspaceSpaceSpaceAssignedAccount
      //   .findOne({
      //     account: tokenData.accountId,
      //     organization: tokenData.organizationId,
      //     deleted: false,
      //   })
      //   .populate([
      //     {
      //       path: 'workspace',
      //       model: RecruitmentWorkspace,
      //       options: { sort: { createdAt: -1 } },
      //       // populate: {
      //       //   path: 'workspaceSpace',
      //       //   model: RecruitmentWorkspaceSpace,
      //       //   options: { sort: { createdAt: -1 } },
      //       // },
      //     },
      //   ])
      //   .sort({ createdAt: -1 });

      if (isEmpty(account)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.NOT_FOUND,
          statusCode: ActionStatus.NOT_FOUND,
          message: 'Account does not exists',
        });
      }

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: ActionStatus.DATA_EXISTS,
        // message: `We've successfully created your account. Please enter the verification code that was sent to your email address`,
        data: { account },
      });
    } catch (error) {
      console.log(error);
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

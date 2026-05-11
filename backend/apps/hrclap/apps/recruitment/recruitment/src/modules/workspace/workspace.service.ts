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
import { CreateWorkspaceDTO } from './dto';

@Injectable()
export class WorkspaceService {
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

  public async fetch(tokenData: IAuthTokenPayload): Promise<IResponseHandlerParams> {
    try {
      const workspaceSpaceSpaceAssignedAccount = await this.workspaceSpaceSpaceAssignedAccount
        .find({
          account: tokenData.accountId,
          organization: tokenData.organizationId,
          deleted: false,
        })
        .sort({
          createdAt: -1,
        });

      if (isEmpty(workspaceSpaceSpaceAssignedAccount)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.NOT_FOUND,
          statusCode: ActionStatus.NOT_FOUND,
          message: 'No result(s) found',
        });
      }

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: ActionStatus.DATA_EXISTS,
        data: workspaceSpaceSpaceAssignedAccount,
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

  public async create(body: CreateWorkspaceDTO, tokenData: IAuthTokenPayload): Promise<IResponseHandlerParams> {
    try {
      /* Create workspace */
      const workspace = await this.recruitmentWorkspace.create({
        name: body.name,
        description: body.description,
        organization: tokenData.organizationId,
      });

      /* Create workspace -> Create space */
      await this.recruitmentWorkspaceSpace.create({
        name: 'Untitled Space',
        workspace: workspace._id,
        organization: tokenData.organizationId,
      });

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: ActionStatus.DATA_CREATED,
        data: workspace,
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

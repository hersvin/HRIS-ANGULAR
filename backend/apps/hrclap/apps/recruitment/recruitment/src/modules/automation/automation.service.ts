import { HttpStatus, Injectable } from '@nestjs/common';
import { RecruitmentAutomation, RecruitmentJob, SSOAccount } from 'apps/hrclap/common/databases';
import { ResponseHandlerService } from 'apps/hrclap/common/services';
import { ActionStatus } from 'apps/hrclap/common/constants';
import { IAuthTokenPayload, IResponseHandlerParams } from 'apps/hrclap/common/interfaces';
import { InjectModel } from 'nestjs-typegoose';
import { ReturnModelType } from '@typegoose/typegoose';
import { isEmpty } from 'lodash';
import { CreateAutomationDTO } from './dto';

@Injectable()
export class AutomationService {
  constructor(@InjectModel(RecruitmentAutomation) private readonly automation: ReturnModelType<typeof RecruitmentAutomation>) {}

  public async fetch(tokenData: IAuthTokenPayload): Promise<IResponseHandlerParams> {
    try {
      const automations = await this.automation
        .find({
          account: tokenData.accountId,
          organization: tokenData.organizationId,
          workspace: tokenData.workspaceId,
          workspaceSpace: tokenData.workspaceSpaceId,
          deleted: false,
        })
        .populate({
          path: 'createdBy',
          model: SSOAccount,
          select: {
            _id: 1,
            firstName: 1,
            lastName: 1,
            profilePhoto: 1,
          },
        })
        .sort({
          createdAt: -1,
        });

      if (isEmpty(automations)) {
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
        data: automations,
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

  public async fetchById(automationId: string, tokenData: IAuthTokenPayload): Promise<IResponseHandlerParams> {
    try {
      const automation = await this.automation
        .findOne({
          _id: automationId,
          account: tokenData.accountId,
          organization: tokenData.organizationId,
          workspace: tokenData.workspaceId,
          workspaceSpace: tokenData.workspaceSpaceId,
          deleted: false,
        })
        .populate({
          path: 'createdBy',
          model: SSOAccount,
          select: {
            _id: 1,
            firstName: 1,
            lastName: 1,
            profilePhoto: 1,
          },
        });

      if (isEmpty(automation)) {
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
        data: automation,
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

  public async create(body: CreateAutomationDTO, tokenData: IAuthTokenPayload): Promise<IResponseHandlerParams> {
    try {
      let title = body.title;
      const totalOfSameTitle = await this.automation.find({ position: body.title }).count();

      if (totalOfSameTitle > 0) {
        title = `${title} (${totalOfSameTitle + 1})`;
      }

      const createdAutomation = await this.automation.create({
        title: title,
        description: body.description,
        actions: [],
        settings: {},
        createdBy: tokenData.accountId,
        workspace: tokenData.workspaceId,
        workspaceSpace: tokenData.workspaceSpaceId,
        organization: tokenData.organizationId,
      });

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: ActionStatus.DATA_CREATED,
        message: 'Successfully created',
        data: createdAutomation,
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

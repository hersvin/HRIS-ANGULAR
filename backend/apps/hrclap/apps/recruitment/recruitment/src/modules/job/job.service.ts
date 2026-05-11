import { HttpStatus, Injectable } from '@nestjs/common';
import { RecruitmentJob, SSOAccount } from 'apps/hrclap/common/databases';
import { ResponseHandlerService } from 'apps/hrclap/common/services';
import { ActionStatus } from 'apps/hrclap/common/constants';
import { IAuthTokenPayload, IResponseHandlerParams } from 'apps/hrclap/common/interfaces';
import { InjectModel } from 'nestjs-typegoose';
import { ReturnModelType } from '@typegoose/typegoose';
import { isEmpty } from 'lodash';
import { CreateJobDTO, UpdateJobDTO } from './dto';

@Injectable()
export class JobService {
  constructor(@InjectModel(RecruitmentJob) private readonly job: ReturnModelType<typeof RecruitmentJob>) {}

  public async fetch(tokenData: IAuthTokenPayload): Promise<IResponseHandlerParams> {
    try {
      const jobs = await this.job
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

      if (isEmpty(jobs)) {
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
        data: jobs,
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

  public async create(body: CreateJobDTO, tokenData: IAuthTokenPayload): Promise<IResponseHandlerParams> {
    try {
      let position = body.position;
      const totalOfSamePosition = await this.job.find({ position: body.position }).count();

      if (totalOfSamePosition > 0) {
        position = `${position} (${totalOfSamePosition + 1})`;
      }

      const createdJob = await this.job.create({
        position: position,
        description: body.description,
        type: body.type,
        closingDate: body.closingDate,
        quantity: body.quantity,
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
        data: createdJob,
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

  public async update(jobId: string, body: UpdateJobDTO, tokenData: IAuthTokenPayload): Promise<IResponseHandlerParams> {
    try {
      let position = body.position;
      const totalOfSamePosition = await this.job.find({ position: body.position, $ne: { _id: jobId } }).count();

      if (totalOfSamePosition > 0) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.CONFLICT,
          statusCode: ActionStatus.DATA_EXISTS,
          message: 'Job title is already exists',
        });
      }
      const candidate = await this.job.findOneAndUpdate(
        {
          _id: jobId,
          workspace: tokenData.workspaceId,
          workspaceSpace: tokenData.workspaceSpaceId,
          organization: tokenData.organizationId,
        },
        {
          $set: {
            position: position,
            description: body.description,
            type: body.type,
            closingDate: body.closingDate,
            quantity: body.quantity,
          },
        },
        { new: true },
      );

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: ActionStatus.DATA_CREATED,
        message: 'Successfully created',
        data: candidate,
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

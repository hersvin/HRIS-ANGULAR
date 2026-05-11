import { HttpStatus, Injectable } from '@nestjs/common';
import { RecruitmentCandidate, RecruitmentCandidateBulkUpload, SSOAccount } from 'apps/hrclap/common/databases';
import { ResponseHandlerService } from 'apps/hrclap/common/services';
import { ActionStatus } from 'apps/hrclap/common/constants';
import { IAuthTokenPayload, IResponseHandlerParams } from 'apps/hrclap/common/interfaces';
import { InjectModel } from 'nestjs-typegoose';
import { ReturnModelType } from '@typegoose/typegoose';
import { isEmpty } from 'lodash';
import { CreateBulkUploadDTO } from './dto';

@Injectable()
export class CandidateBulkUploadService {
  constructor(
    @InjectModel(RecruitmentCandidateBulkUpload) private readonly candidateBulkUpload: ReturnModelType<typeof RecruitmentCandidateBulkUpload>,
  ) {}

  public async fetchBulkUpload(tokenData: IAuthTokenPayload): Promise<IResponseHandlerParams> {
    try {
      const candidateBulkUpload = await this.candidateBulkUpload
        .find(
          {
            account: tokenData.accountId,
            organization: tokenData.organizationId,
            workspace: tokenData.workspaceId,
            workspaceSpace: tokenData.workspaceSpaceId,
            deleted: false,
          },
          {
            organization: 0,
            workspace: 0,
            workspaceSpace: 0,
            updatedAt: 0,
            'files.value': 0,
          },
        )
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

      if (isEmpty(candidateBulkUpload)) {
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
        data: candidateBulkUpload,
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

  public async fetchById(bulkUploadId: string, tokenData: IAuthTokenPayload): Promise<IResponseHandlerParams> {
    try {
      const candidateBulkUpload = await this.candidateBulkUpload
        .findOne(
          {
            _id: bulkUploadId,
            organization: tokenData.organizationId,
            workspace: tokenData.workspaceId,
            workspaceSpace: tokenData.workspaceSpaceId,
            deleted: false,
          },
          {
            updatedAt: 0,
            deleted: 0,
            'files.extractionStatusMessage': 0,
          },
        )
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

      if (isEmpty(candidateBulkUpload)) {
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
        data: candidateBulkUpload,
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

  public async fetchByFileId(bulkUploadId: string, fileId: string, tokenData: IAuthTokenPayload): Promise<IResponseHandlerParams> {
    try {
      const candidateBulkUpload = await this.candidateBulkUpload.findOne(
        {
          _id: bulkUploadId,
          organization: tokenData.organizationId,
          workspace: tokenData.workspaceId,
          workspaceSpace: tokenData.workspaceSpaceId,
          deleted: false,
        },
        {
          files: { $elemMatch: { id: fileId } },
        },
      );

      if (isEmpty(candidateBulkUpload)) {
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
        data: candidateBulkUpload,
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

  public async create(body: CreateBulkUploadDTO, tokenData: IAuthTokenPayload): Promise<IResponseHandlerParams> {
    try {
      let name = body.name;
      const totalOfSameName = await this.candidateBulkUpload.find({ name: body.name }).count();

      if (totalOfSameName > 0) {
        name = `${name} (${totalOfSameName + 1})`;
      }

      const candidateBulkUpload = await this.candidateBulkUpload.create({
        name: name,
        description: body.description || '',
        saveAutomatically: body.saveAutomatically,
        notifyAfter: body.notifyAfter,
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
        data: candidateBulkUpload,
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

  // public async softDeleteBulkUpload(query: SoftDeleteBulkUploadDTO, tokenData: IAuthTokenPayload): Promise<IResponseHandlerParams> {
  //   try {
  //     // TO fix: theres a bug
  //     // console.log('bulkUploadIds', query);
  //     // await this.candidateBulkUpload.updateMany(
  //     //   {
  //     //     $in: { _id: query.ids },
  //     //     organization: tokenData.organizationId,
  //     //     workspace: tokenData.workspaceId,
  //     //     workspaceSpace: tokenData.workspaceSpaceId,
  //     //   },
  //     //   {
  //     //     $set: { deleted: true },
  //     //   },
  //     // );
  //     return ResponseHandlerService({
  //       success: true,
  //       httpCode: HttpStatus.OK,
  //       statusCode: ActionStatus.DATA_DELETED,
  //       message: 'Successfully deleted',
  //     });
  //   } catch (error) {
  //     return ResponseHandlerService({
  //       success: false,
  //       httpCode: HttpStatus.INTERNAL_SERVER_ERROR,
  //       statusCode: ActionStatus.INTERNAL_SERVER_ERROR,
  //       message: 'Unable to process your data',
  //       errorDetails: error,
  //     });
  //   }
  // }
}

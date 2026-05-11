import { HttpStatus, Injectable } from '@nestjs/common';
import { RecruitmentCandidate, RecruitmentCandidateBulkUpload, SSOAccount } from 'apps/hrclap/common/databases';
import { ResponseHandlerService } from 'apps/hrclap/common/services';
import { ActionStatus } from 'apps/hrclap/common/constants';
import { IAuthTokenPayload, IResponseHandlerParams } from 'apps/hrclap/common/interfaces';
import { InjectModel } from 'nestjs-typegoose';
import { ReturnModelType } from '@typegoose/typegoose';
import { isEmpty } from 'lodash';
import { CreateCandidateDTO } from './dto';

@Injectable()
export class CandidateService {
  constructor(
    @InjectModel(RecruitmentCandidateBulkUpload) private readonly candidateBulkUpload: ReturnModelType<typeof RecruitmentCandidateBulkUpload>,
    @InjectModel(RecruitmentCandidate) private readonly candidate: ReturnModelType<typeof RecruitmentCandidate>,
  ) {}

  public async fetch(tokenData: IAuthTokenPayload): Promise<IResponseHandlerParams> {
    try {
      const candidates = await this.candidate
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

      if (isEmpty(candidates)) {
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
        data: candidates,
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

  public async fetchById(candidateId: string, tokenData: IAuthTokenPayload): Promise<IResponseHandlerParams> {
    try {
      const candidate = await this.candidate
        .findOne({
          _id: candidateId,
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

      if (isEmpty(candidate)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.NOT_FOUND,
          statusCode: ActionStatus.NOT_FOUND,
          message: 'No result(s) found',
        });
      }

      const candidateBulkUpload = await this.candidateBulkUpload.aggregate([
        { $match: { 'files.candidateId': candidateId } },
        {
          $project: {
            files: {
              $filter: {
                input: '$files',
                as: 'files',
                cond: { $eq: ['$$files.candidateId', '689753e0-1151-4d21-81e9-4584f06747f8'] },
              },
            },
          },
        },
      ]);

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: ActionStatus.DATA_EXISTS,
        data: { candidate: candidate, candidateBulkUpload: candidateBulkUpload },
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

  public async create(body: CreateCandidateDTO, tokenData: IAuthTokenPayload): Promise<IResponseHandlerParams> {
    try {
      const parsedContactNumbers = body.contactNumbers.map((p) => p.value);
      const isEmailOrNumberExist = await this.candidate
        .find({
          $or: [
            {
              emailAddresses: { $in: body.emailAddresses },
            },
            {
              'contactNumbers.value': { $in: parsedContactNumbers },
            },
          ],
        })
        .count();

      if (isEmailOrNumberExist > 0) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.NOT_FOUND,
          statusCode: ActionStatus.NOT_FOUND,
          message: 'Email or number is already exist',
        });
      }

      const candidate = await this.candidate.create({
        ...body,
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

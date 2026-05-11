import { HttpStatus, Injectable } from '@nestjs/common';
import { ResponseHandlerService } from 'apps/hrclap/common/services';
import { ActionStatus } from 'apps/hrclap/common/constants';
import { IAuthTokenPayload, IResponseHandlerParams } from 'apps/hrclap/common/interfaces';
import { EvaluateTriggerDTO } from './dto';

@Injectable()
export class TriggerService {
  constructor() {} // @InjectModel(RecruitmentCandidateBulkUpload) private readonly candidateBulkUpload: ReturnModelType<typeof RecruitmentCandidateBulkUpload>,

  public async evaluate(body: EvaluateTriggerDTO, tokenData: IAuthTokenPayload): Promise<IResponseHandlerParams> {
    try {
      return ResponseHandlerService({
        success: false,
        httpCode: HttpStatus.BAD_REQUEST,
        statusCode: ActionStatus.REQUEST_DENIED,
        message: 'Request cannot process',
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

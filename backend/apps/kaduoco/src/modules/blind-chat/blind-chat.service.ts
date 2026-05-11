import { HttpStatus, Injectable } from '@nestjs/common';
import { FindDuoDTO } from './dto';
import { IResponseHandlerParams, ResponseHandlerService, KDCAccounts, STATUS_CODE } from 'apps/hc-be-common';
import { ReturnModelType } from '@typegoose/typegoose';
import { InjectModel } from 'nestjs-typegoose';
import { isEmpty } from 'lodash';

@Injectable()
export class BlindChatService {
  constructor(@InjectModel(KDCAccounts) private readonly accounts: ReturnModelType<typeof KDCAccounts>) {}

  public async findDuo(body: FindDuoDTO): Promise<IResponseHandlerParams> {
    try {
      const targetUser = await this.accounts.findOne({
        tags: { $in: body.tags },
      });

      if (!isEmpty(targetUser)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.OK,
          statusCode: STATUS_CODE.HAS_DATA,
          data: {
            targetUser,
          },
        });
      }

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.CREATED,
        statusCode: STATUS_CODE.DATA_CREATED,
        message: 'Account was created',
        data: {},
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
}

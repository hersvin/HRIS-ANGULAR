import { HttpStatus, Injectable } from '@nestjs/common';
import { CreateAccountDTO } from './dto';
import { IResponseHandlerParams, ResponseHandlerService, STATUS_CODE } from 'apps/hc-be-common';

@Injectable()
export class ProductsService {
  public async create(body: CreateAccountDTO): Promise<IResponseHandlerParams> {
    try {
      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.CREATED,
        statusCode: STATUS_CODE.DATA_CREATED,
        message: 'Account was created',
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

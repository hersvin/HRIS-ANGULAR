import { HttpStatus, Injectable } from '@nestjs/common';
import { CreateProductDTO } from './dto';
import {
  ALGNExtras,
  ALGNExtrasGroups,
  ALGNProducts,
  ALGNVariations,
  IResponseHandlerParams,
  ResponseHandlerService,
  STATUS_CODE,
} from 'apps/hc-be-common';
import { ReturnModelType } from '@typegoose/typegoose';
import { InjectModel } from 'nestjs-typegoose';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(ALGNProducts) private readonly products: ReturnModelType<typeof ALGNProducts>,
    @InjectModel(ALGNVariations) private readonly variations: ReturnModelType<typeof ALGNVariations>,
    @InjectModel(ALGNExtrasGroups) private readonly extrasGroups: ReturnModelType<typeof ALGNExtrasGroups>,
    @InjectModel(ALGNExtras) private readonly extras: ReturnModelType<typeof ALGNExtras>,
  ) {}

  public async create(body: CreateProductDTO): Promise<IResponseHandlerParams> {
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

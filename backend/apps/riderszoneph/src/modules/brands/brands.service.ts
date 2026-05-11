import { HttpStatus, Injectable } from '@nestjs/common';
import { CreateBrandDTO, UpdateBrandDTO } from './dto';
import { IResponseHandlerParams, ResponseHandlerService, RZBrands, STATUS_CODE } from 'apps/hc-be-common';
import { ReturnModelType } from '@typegoose/typegoose';
import { InjectModel } from 'nestjs-typegoose';
import { isEmpty } from 'lodash';

@Injectable()
export class BrandsService {
  constructor(@InjectModel(RZBrands) private readonly brands: ReturnModelType<typeof RZBrands>) {}

  public async create(body: CreateBrandDTO): Promise<IResponseHandlerParams> {
    try {
      const createdBrand = await this.brands.create(body);
      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.CREATED,
        statusCode: STATUS_CODE.DATA_CREATED,
        message: 'Brand was created',
        data: createdBrand,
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

  public async updateById(body: UpdateBrandDTO, brandId: string): Promise<IResponseHandlerParams> {
    try {
      await this.brands.findOneAndUpdate({ _id: brandId }, { name: body.name });
      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.CREATED,
        statusCode: STATUS_CODE.DATA_CREATED,
        message: 'Brand was updated',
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

  public async findAll(): Promise<IResponseHandlerParams> {
    try {
      const brands = await this.brands.find();

      if (isEmpty(brands)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.NOT_FOUND,
          statusCode: STATUS_CODE.NOT_FOUND,
          message: `No results found`,
        });
      }

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: STATUS_CODE.HAS_DATA,
        data: brands,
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

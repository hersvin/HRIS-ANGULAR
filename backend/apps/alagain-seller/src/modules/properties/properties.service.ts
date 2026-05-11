import { HttpStatus, Injectable } from '@nestjs/common';
import { CreatePropertyDTO } from './dto';
import {
  ALGNProperties,
  IResponseHandlerParams,
  ResponseHandlerService,
  IAuthorizationTokenData,
  STATUS_CODE,
  ALGNBranches,
} from 'apps/hc-be-common';
import { InjectModel } from 'nestjs-typegoose';
import { ReturnModelType } from '@typegoose/typegoose';
import { PaginationDecoratorDTO } from '../../decorators/pageination.decorator';
import { isEmpty } from 'lodash';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class PropertiesService {
  constructor(
    @InjectModel(ALGNProperties) private readonly properties: ReturnModelType<typeof ALGNProperties>,
    @InjectModel(ALGNBranches) private readonly branches: ReturnModelType<typeof ALGNBranches>,
  ) {}
  public async create(body: CreatePropertyDTO, data: IAuthorizationTokenData): Promise<IResponseHandlerParams> {
    try {
      console.log('data ', data);
      const property = await this.properties.create({
        name: body.name,
        members: [
          {
            id: data.accountId,
            creator: true,
            role: 'admin',
            dateAdded: new Date().toISOString(),
          },
        ],
        verified: false,
      });

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.CREATED,
        statusCode: STATUS_CODE.DATA_CREATED,
        message: 'Successfully created',
        data: property,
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

  public async fetch(data: IAuthorizationTokenData): Promise<IResponseHandlerParams> {
    try {
      const properties = await this.properties
        .find({ 'members.id': data.accountId }, {})
        .populate([
          {
            path: 'branches',
            model: ALGNBranches,
            options: { sort: { createdAt: -1 } },
            select: 'name createdAt updatedAt',
          },
        ])
        .lean();

      if (isEmpty(properties)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.NOT_FOUND,
          statusCode: STATUS_CODE.NOT_FOUND,
          message: 'No result(s) found',
        });
      }

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: STATUS_CODE.HAS_DATA,
        data: properties,
      });
    } catch (error) {
      console.log(error);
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

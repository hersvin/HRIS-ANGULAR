import { HttpStatus, Injectable } from '@nestjs/common';
import { CreateBranchDTO } from './dto';
import { ALGNBranches, IAuthorizationTokenData, IResponseHandlerParams, ResponseHandlerService, STATUS_CODE } from 'apps/hc-be-common';
import { InjectModel } from 'nestjs-typegoose';
import { ReturnModelType } from '@typegoose/typegoose';
import { v4 as uuidv4 } from 'uuid';
import { isEmpty } from 'lodash';

@Injectable()
export class BranchesService {
  constructor(@InjectModel(ALGNBranches) private readonly branches: ReturnModelType<typeof ALGNBranches>) {}

  public async create(body: CreateBranchDTO, data: IAuthorizationTokenData): Promise<IResponseHandlerParams> {
    try {
      const property = await this.branches.create({
        shortName: uuidv4(),
        name: body.name,
        description: body.description,
        latLng: body.latLng,
        address: body.address,
        photo: body.photo,
        coverPhoto: body.coverPhoto,
        verified: false,
        property: data.propertyId,
        members: [
          {
            id: data.accountId,
            creator: true,
            role: 'admin',
            dateAdded: new Date().toISOString(),
          },
        ],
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
      const branches = await this.branches.find({ 'members.id': data.accountId }).sort({
        createdAt: -1,
      });

      if (isEmpty(branches)) {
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
        data: branches,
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

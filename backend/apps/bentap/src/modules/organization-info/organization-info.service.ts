import {
  AccountInfo,
  IResponseHandlerParams,
  OrganizationInfo,
  OrganizationInfoOffice,
  ResponseHandlerService,
  STATUS_CODE,
} from 'apps/hc-be-common';
import { isEmpty } from 'lodash';
import { HttpStatus, Injectable } from '@nestjs/common';
import { UpdateOrganizationInfoDto } from './dto/update-organization-info.dto';
import { CreateOrganizationInfoDTO, HeaderSessionDTO } from './dto/create-organization-info.dto';
import { InjectModel } from 'nestjs-typegoose';
import { ReturnModelType } from '@typegoose/typegoose';

@Injectable()
export class OrganizationInfoService {
  constructor(
    // @InjectModel(AccountInfo.name)
    // private readonly accountInfo: Model<AccountInfoDocument>,
    // @InjectModel(OrganizationInfo.name)
    // private readonly organizationInfo: Model<OrganizationInfoDocument>,
    // @InjectModel(OrganizationInfoOffice.name)
    // private readonly organizationInfoOffice: Model<OrganizationInfoOfficeDocument>,

    @InjectModel(AccountInfo) private readonly accountInfo: ReturnModelType<typeof AccountInfo>,
    @InjectModel(OrganizationInfo) private readonly organizationInfo: ReturnModelType<typeof OrganizationInfo>,
    @InjectModel(OrganizationInfoOffice) private readonly organizationInfoOffice: ReturnModelType<typeof OrganizationInfoOffice>,
  ) {}

  public async create(body: CreateOrganizationInfoDTO): Promise<void> {
    const organizationInfo = await this.organizationInfo.create({
      isDefault: true,
      isActive: true,
      name: body.organizationName,
      domain: body.organizationName.toLowerCase().replace(/ /g, '-'),
      totalMember: body.organizationMember,
      country: body.country,
    });

    const organizationInfoOffice = await this.organizationInfoOffice.create({
      isDefault: true,
      isActive: true,
      name: body.organizationName,
      domain: body.organizationName.toLowerCase().replace(/ /g, '-'),
      totalMember: body.organizationMember,
      country: body.country,
    });
  }

  public async findAll(headerSession: HeaderSessionDTO): Promise<IResponseHandlerParams> {
    const accountInfo = await this.accountInfo
      .findOne(
        {
          _id: headerSession.accountInfoId,
        },
        { organizationInfo: 1 },
      )
      .populate([
        {
          path: 'organizationInfo',
          populate: {
            path: 'organizationInfoOffice',
          },
        },
      ]);

    if (isEmpty(accountInfo)) {
      return ResponseHandlerService({
        success: false,
        httpCode: HttpStatus.NOT_FOUND,
        statusCode: STATUS_CODE.NOT_FOUND,
        message: 'No result found',
      });
    }

    return ResponseHandlerService({
      success: true,
      httpCode: HttpStatus.OK,
      statusCode: STATUS_CODE.HAS_DATA,
      data: accountInfo.organizationInfo,
    });
  }

  findOne(id: number) {
    return `This action returns a #${id} organizationInfo`;
  }

  update(id: number, updateOrganizationInfoDto: UpdateOrganizationInfoDto) {
    return `This action updates a #${id} organizationInfo`;
  }

  remove(id: number) {
    return `This action removes a #${id} organizationInfo`;
  }
}

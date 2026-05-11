import { Account, IResponseHandlerParams, Organization, OrganizationOffice, ResponseHandlerService, STATUS_CODE } from 'apps/hc-be-common';
import { isEmpty } from 'lodash';
import { HttpStatus, Injectable } from '@nestjs/common';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { CreateOrganizationDTO, HeaderSessionDTO } from './dto/create-organization.dto';
import { InjectModel } from 'nestjs-typegoose';
import { ReturnModelType } from '@typegoose/typegoose';

@Injectable()
export class OrganizationService {
  constructor(
    // @InjectModel(Account.name)
    // private readonly account: Model<AccountDocument>,
    // @InjectModel(Organization.name)
    // private readonly organization: Model<OrganizationDocument>,
    // @InjectModel(OrganizationOffice.name)
    // private readonly organizationOffice: Model<OrganizationOfficeDocument>,

    @InjectModel(Account) private readonly account: ReturnModelType<typeof Account>,
    @InjectModel(Organization) private readonly organization: ReturnModelType<typeof Organization>,
    @InjectModel(OrganizationOffice) private readonly organizationOffice: ReturnModelType<typeof OrganizationOffice>,
  ) {}

  public async create(body: CreateOrganizationDTO): Promise<void> {
    const organization = await this.organization.create({
      isDefault: true,
      isActive: true,
      name: body.organizationName,
      domain: body.organizationName.toLowerCase().replace(/ /g, '-'),
      totalMember: body.organizationMember,
      country: body.country,
    });

    const organizationOffice = await this.organizationOffice.create({
      isDefault: true,
      isActive: true,
      name: body.organizationName,
      domain: body.organizationName.toLowerCase().replace(/ /g, '-'),
      totalMember: body.organizationMember,
      country: body.country,
    });
  }

  public async findAll(headerSession: HeaderSessionDTO): Promise<IResponseHandlerParams> {
    const account = await this.account
      .findOne(
        {
          _id: headerSession.accountId,
        },
        { organization: 1 },
      )
      .populate([
        {
          path: 'organization',
          populate: {
            path: 'organizationOffice',
          },
        },
      ]);

    if (isEmpty(account)) {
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
      data: account.organization,
    });
  }

  findOne(id: number) {
    return `This action returns a #${id} organization`;
  }

  update(id: number, updateOrganizationDto: UpdateOrganizationDto) {
    return `This action updates a #${id} organization`;
  }

  remove(id: number) {
    return `This action removes a #${id} organization`;
  }
}

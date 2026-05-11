import { HttpStatus, Injectable } from '@nestjs/common';
import { CreateAccountInfoDto } from './dto/create-account-info.dto';
import { UpdateAccountInfoDto } from './dto/update-account-info.dto';
import { IResponseHandlerParams, ResponseHandlerService, STATUS_CODE } from 'apps/hc-be-common';

@Injectable()
export class AccountInfoService {
  constructor() // @InjectModel(AccountInfoCredential.name) // private readonly accountInfo: Model<AccountInfoDocument>, // @InjectModel(AccountInfo.name)
  // private readonly accountInfoCredential: Model<AccountInfoCredentialDocument>,
  // @InjectModel(AccountInfoPermission.name)
  // private readonly accountInfoPermission: Model<AccountInfoPermissionDocument>,
  {}

  public async create(createAccountInfoDto: CreateAccountInfoDto): Promise<IResponseHandlerParams> {
    // const accountInfoPermission = await this.accountInfoPermission.insertMany([
    //   {
    //     type: 'ADMIN',
    //   },
    //   {
    //     type: 'HR',
    //   },
    // ]);

    // console.log('accountInfoPermission ', accountInfoPermission);

    // const accountInfo = await this.accountInfo.create({ name: 'Mark', accountInfoPermissions: accountInfoPermission });
    // console.log('created data ', accountInfo);

    // const accountInfoCredential = await this.accountInfoCredential.create({
    //   emailAddress: 'admin@yopmail.com',
    //   password: '1234',
    //   accountInfo,
    // });

    // console.log('accountInfoCredential data ', accountInfoCredential);

    return ResponseHandlerService({
      success: false,
      httpCode: HttpStatus.CREATED,
      statusCode: STATUS_CODE.ACCOUNT_CREATED,
    });
  }

  public async findAll(): Promise<IResponseHandlerParams> {
    try {
      // console.log('AccountInfo.name ', AccountInfo.name);
      // const accountInfoCredential = await this.accountInfoCredential.find().populate('accountInfo');
      // const accountInfo = await this.accountInfo.find().populate('accountInfoPermissions');

      // console.log('accountInfo ', accountInfo);

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: STATUS_CODE.ACCOUNT_CREATED,
        // data: { accountInfo, accountInfoCredential },
      });
    } catch (error) {
      console.log('error ', error);
      return ResponseHandlerService({
        success: false,
        httpCode: HttpStatus.INTERNAL_SERVER_ERROR,
        statusCode: STATUS_CODE.INTERNAL_SERVER_ERROR,
        message: 'Unable to process your data',
        errorDetails: error,
      });
    }
  }

  findOne(id: number) {
    return `This action returns a #${id} accountInfo`;
  }

  update(id: number, updateAccountInfoDto: UpdateAccountInfoDto) {
    return `This action updates a #${id} accountInfo`;
  }

  remove(id: number) {
    return `This action removes a #${id} accountInfo`;
  }
}

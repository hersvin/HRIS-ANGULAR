import { HttpStatus, Injectable } from '@nestjs/common';
import { CreateAccountDto } from './dto/create-account.dto';
import { IResponseHandlerParams, ResponseHandlerService, STATUS_CODE } from 'apps/hc-be-common';

@Injectable()
export class AccountService {
  constructor() // private readonly accountPermission: Model<AccountPermissionDocument>, // @InjectModel(AccountPermission.name) // private readonly accountCredential: Model<AccountCredentialDocument>, // @InjectModel(AccountCredential.name) // private readonly account: Model<AccountDocument>, // @InjectModel(Account.name)
  {}

  public async create(createAccountDto: CreateAccountDto): Promise<IResponseHandlerParams> {
    // const accountPermission = await this.accountPermission.insertMany([
    //   {
    //     type: 'ADMIN',
    //   },
    //   {
    //     type: 'HR',
    //   },
    // ]);

    // console.log('accountPermission ', accountPermission);

    // const account = await this.account.create({ name: 'Mark', accountPermissions: accountPermission });
    // console.log('created data ', account);

    // const accountCredential = await this.accountCredential.create({
    //   emailAddress: 'admin@yopmail.com',
    //   password: '1234',
    //   account,
    // });

    // console.log('accountCredential data ', accountCredential);

    return ResponseHandlerService({
      success: false,
      httpCode: HttpStatus.CREATED,
      statusCode: STATUS_CODE.ACCOUNT_CREATED,
    });
  }

  public async findAll(): Promise<IResponseHandlerParams> {
    try {
      // console.log('Account.name ', Account.name);
      // const accountCredential = await this.accountCredential.find().populate('account');
      // const account = await this.account.find().populate('accountPermissions');

      // console.log('account ', account);

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: STATUS_CODE.ACCOUNT_CREATED,
        // data: { account, accountCredential },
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
    return `This action returns a #${id} account`;
  }

  update(id: number, updateAccountDto: any) {
    return `This action updates a #${id} account`;
  }

  remove(id: number) {
    return `This action removes a #${id} account`;
  }
}

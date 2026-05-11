import { Controller, HttpCode, HttpStatus, Headers, Get, UseInterceptors } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hrclap/common/interfaces';
import { AccountService } from './account.service';
import { HTTPInterceptor } from 'apps/hrclap/common/decorators';

@ApiBearerAuth(process.env.AUTHORIZATION_KEY)
@ApiTags('Account')
@Controller('account')
export class AccountController {
  constructor(private readonly accountService: AccountService) {}

  @Get()
  @UseInterceptors(HTTPInterceptor)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: `Fetch account information`,
  })
  public async signIn(@Headers() headers: ParameterDecorator): Promise<IResponseHandlerParams> {
    return await this.accountService.accountInfo(headers['payload']);
  }
}

import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hc-be-common';
import { AccountsService } from './accounts.service';
import { Controller, Get, Param, Req, UseInterceptors } from '@nestjs/common';
import { HTTPInterceptor } from '../../decorators/http.interceptor';

@ApiBearerAuth(process.env.AUTHORIZATION_KEY)
@ApiTags('Account')
@Controller('account')
export class AccountsController {
  constructor(private readonly accountsService: AccountsService) {}

  @Get()
  @UseInterceptors(HTTPInterceptor)
  @ApiOperation({
    summary: `Fetch account`,
  })
  public async fetchAccount(@Req() req: Request): Promise<IResponseHandlerParams> {
    return await this.accountsService.fetchAccount(req.headers['data']);
  }
}

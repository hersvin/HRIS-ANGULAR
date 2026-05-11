import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hc-be-common';
import { AccountsService } from './accounts.service';
import { Controller, Post, Body, Headers, Req, Get, UseInterceptors } from '@nestjs/common';
import { HTTPInterceptor } from '../../decorators/http.interceptor';

@ApiBearerAuth(process.env.AUTHORIZATION_KEY)
@ApiTags('Account')
@Controller('account')
export class AccountsController {
  constructor(private readonly accountsService: AccountsService) {}

  @Get()
  @UseInterceptors(HTTPInterceptor)
  @ApiOperation({
    summary: 'Get information',
  })
  public async fetch(@Req() req: Request): Promise<IResponseHandlerParams> {
    return this.accountsService.fetch(req.headers['data']);
  }
}

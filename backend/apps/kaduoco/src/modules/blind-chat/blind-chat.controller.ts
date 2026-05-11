import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hc-be-common';
import { BlindChatService } from './blind-chat.service';
import { Controller, Post, Body, Headers, Req, Get, Param } from '@nestjs/common';
import { FindDuoDTO } from './dto';

@ApiBearerAuth(process.env.AUTHORIZATION_KEY)
@ApiTags('Blind Chat')
@Controller('blind-chat')
export class BlindChatController {
  constructor(private readonly blindChatService: BlindChatService) {}

  @Post('find-duo')
  @ApiOperation({
    summary: `Find duo account`,
  })
  public async login(@Body() body: FindDuoDTO): Promise<IResponseHandlerParams> {
    return await this.blindChatService.findDuo(body);
  }
}

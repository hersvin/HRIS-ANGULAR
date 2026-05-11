import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hc-be-common';
import { CallService } from './call.service';
import { Controller, Get } from '@nestjs/common';

@ApiTags('Managing conference call')
@Controller('call')
export class CallController {
  constructor(private readonly callService: CallService) {}

  @Get()
  @ApiOperation({
    summary: `Initiate call`,
  })
  public async call(): Promise<IResponseHandlerParams> {
    return await this.callService.call();
  }
}

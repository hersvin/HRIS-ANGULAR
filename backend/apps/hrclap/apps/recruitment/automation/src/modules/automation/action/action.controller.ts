import { Controller, Headers, UseInterceptors, Post, Body } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hrclap/common/interfaces';
import { ActionService } from './action.service';
import { HTTPInterceptor } from 'apps/hrclap/common/decorators';
import { JoiPipe } from 'nestjs-joi';
import { ActionDTO } from './dto';

@ApiBearerAuth(process.env.AUTHORIZATION_KEY)
@ApiTags('Action')
@Controller('action')
export class ActionController {
  constructor(private readonly actionService: ActionService) {}

  @Post('evaluate')
  // @UseInterceptors(HTTPInterceptor)
  @ApiOperation({
    summary: `Evaluate the trigger of automation`,
  })
  public async evaluate(@Body(JoiPipe) body: ActionDTO, @Headers() headers: ParameterDecorator): Promise<IResponseHandlerParams> {
    return await this.actionService.evaluate(body, headers['payload']);
  }

  @Post('resume')
  // @UseInterceptors(HTTPInterceptor)
  @ApiOperation({
    summary: `Evaluate the trigger of automation`,
  })
  public async resume(@Body(JoiPipe) body: ActionDTO, @Headers() headers: ParameterDecorator): Promise<IResponseHandlerParams> {
    return await this.actionService.resume(body, headers['payload']);
  }
}

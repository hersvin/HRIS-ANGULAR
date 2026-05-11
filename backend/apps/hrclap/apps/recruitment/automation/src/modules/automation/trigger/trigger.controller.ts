import { Controller, Headers, UseInterceptors, Post, Body } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hrclap/common/interfaces';
import { TriggerService } from './trigger.service';
import { HTTPInterceptor } from 'apps/hrclap/common/decorators';
import { JoiPipe } from 'nestjs-joi';
import { EvaluateTriggerDTO } from './dto';

@ApiBearerAuth(process.env.AUTHORIZATION_KEY)
@ApiTags('Trigger')
@Controller('trigger')
export class TriggerController {
  constructor(private readonly triggerService: TriggerService) {}

  @Post('evaluate')
  @UseInterceptors(HTTPInterceptor)
  @ApiOperation({
    summary: `Evaluate the trigger of automation`,
  })
  public async evaluate(@Body(JoiPipe) body: EvaluateTriggerDTO, @Headers() headers: ParameterDecorator): Promise<IResponseHandlerParams> {
    return await this.triggerService.evaluate(body, headers['payload']);
  }
}

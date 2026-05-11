import { Controller, HttpCode, HttpStatus, Headers, Get, UseInterceptors, Body, Post, Patch, Param } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hrclap/common/interfaces';
import { HTTPInterceptor } from 'apps/hrclap/common/decorators';
import { CreateAutomationDTO } from './dto';
import { JoiPipe } from 'nestjs-joi';
import { AutomationService } from './automation.service';

@ApiBearerAuth(process.env.AUTHORIZATION_KEY)
@ApiTags('Automation')
@Controller('automation')
export class AutomationController {
  constructor(private readonly automationService: AutomationService) {}

  @Get()
  @UseInterceptors(HTTPInterceptor)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: `Fetch created automations`,
  })
  public async fetch(@Headers() headers: ParameterDecorator): Promise<IResponseHandlerParams> {
    return await this.automationService.fetch(headers['payload']);
  }

  @Get(':automationId')
  @UseInterceptors(HTTPInterceptor)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: `Fetch created automations`,
  })
  public async fetchById(@Param('automationId') automationId: string, @Headers() headers: ParameterDecorator): Promise<IResponseHandlerParams> {
    return await this.automationService.fetchById(automationId, headers['payload']);
  }

  @Post()
  @UseInterceptors(HTTPInterceptor)
  @ApiOperation({
    summary: `Create a automation`,
  })
  public async create(@Body(JoiPipe) body: CreateAutomationDTO, @Headers() headers: ParameterDecorator): Promise<IResponseHandlerParams> {
    return await this.automationService.create(body, headers['payload']);
  }
}

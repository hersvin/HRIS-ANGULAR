import { Controller, HttpCode, HttpStatus, Headers, Get, UseInterceptors, Body, Post, Patch, Param } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hrclap/common/interfaces';
import { HTTPInterceptor } from 'apps/hrclap/common/decorators';
import { CreateJobDTO } from './dto';
import { JoiPipe } from 'nestjs-joi';
import { JobService } from './job.service';

@ApiBearerAuth(process.env.AUTHORIZATION_KEY)
@ApiTags('Job')
@Controller('job')
export class JobController {
  constructor(private readonly jobService: JobService) {}

  @Get()
  @UseInterceptors(HTTPInterceptor)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: `Fetch created job`,
  })
  public async fetch(@Headers() headers: ParameterDecorator): Promise<IResponseHandlerParams> {
    return await this.jobService.fetch(headers['payload']);
  }

  @Post()
  @UseInterceptors(HTTPInterceptor)
  @ApiOperation({
    summary: `Create a job`,
  })
  public async create(@Body(JoiPipe) body: CreateJobDTO, @Headers() headers: ParameterDecorator): Promise<IResponseHandlerParams> {
    return await this.jobService.create(body, headers['payload']);
  }

  @Patch(':jobId')
  @UseInterceptors(HTTPInterceptor)
  @ApiOperation({
    summary: `Update a job`,
  })
  public async update(
    @Param('jobId') jobId: string,
    @Body(JoiPipe) body: CreateJobDTO,
    @Headers() headers: ParameterDecorator,
  ): Promise<IResponseHandlerParams> {
    return await this.jobService.update(jobId, body, headers['payload']);
  }
}

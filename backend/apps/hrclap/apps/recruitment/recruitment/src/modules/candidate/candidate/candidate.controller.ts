import { Controller, HttpCode, HttpStatus, Headers, Get, UseInterceptors, Body, Post, Param } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hrclap/common/interfaces';
import { CandidateService } from './candidate.service';
import { HTTPInterceptor } from 'apps/hrclap/common/decorators';
import { CreateCandidateDTO } from './dto';
import { JoiPipe } from 'nestjs-joi';

@ApiBearerAuth(process.env.AUTHORIZATION_KEY)
@ApiTags('Candidate')
@Controller('candidate')
export class CandidateController {
  constructor(private readonly candidateService: CandidateService) {}

  @Get()
  @UseInterceptors(HTTPInterceptor)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: `Fetch candidates`,
  })
  public async fetch(@Headers() headers: ParameterDecorator): Promise<IResponseHandlerParams> {
    return await this.candidateService.fetch(headers['payload']);
  }

  @Get(':candidateId/info')
  @UseInterceptors(HTTPInterceptor)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: `Fetch candidate by id`,
  })
  public async fetchById(@Param('candidateId') candidateId: string, @Headers() headers: ParameterDecorator): Promise<IResponseHandlerParams> {
    return await this.candidateService.fetchById(candidateId, headers['payload']);
  }

  @Post()
  @UseInterceptors(HTTPInterceptor)
  @ApiOperation({
    summary: `Create a candidate`,
  })
  public async create(@Body(JoiPipe) body: CreateCandidateDTO, @Headers() headers: ParameterDecorator): Promise<IResponseHandlerParams> {
    return await this.candidateService.create(body, headers['payload']);
  }
}

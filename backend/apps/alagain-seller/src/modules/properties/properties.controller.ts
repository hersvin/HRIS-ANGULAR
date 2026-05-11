import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hc-be-common';
import {
  Controller,
  Post,
  Body,
  SetMetadata,
  createParamDecorator,
  ExecutionContext,
  Get,
  UseGuards,
  UseInterceptors,
  Query,
  Req,
} from '@nestjs/common';
import { CreatePropertyDTO } from './dto';
import { PropertiesService } from './properties.service';
import { AuthGuard } from '@nestjs/passport';
import { HTTPInterceptor } from '../../decorators/http.interceptor';
import { PaginationDecorator, PaginationDecoratorDTO } from '../../decorators/pageination.decorator';
import { JoiPipe } from 'nestjs-joi';

@ApiBearerAuth(process.env.AUTHORIZATION_KEY)
@ApiTags('Properties')
@Controller('properties')
export class PropertiesController {
  constructor(private readonly propertiesService: PropertiesService) {}

  @Post()
  @UseInterceptors(HTTPInterceptor)
  @ApiOperation({
    summary: `Create a property`,
  })
  public async create(@Body() body: CreatePropertyDTO, @Req() request: Request): Promise<IResponseHandlerParams> {
    return this.propertiesService.create(body, request.headers['data']);
  }

  @Get()
  @UseInterceptors(HTTPInterceptor)
  @ApiOperation({
    summary: `Fetch a property`,
  })
  public async fetch(
    // @PaginationDecorator(JoiPipe) pagination: PaginationDecoratorDTO,
    // @Query(JoiPipe) query: PaginationDecoratorDTO,
    @Req() req: Request,
  ): Promise<IResponseHandlerParams> {
    return this.propertiesService.fetch(req.headers['data']);
  }
}

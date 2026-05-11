import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hc-be-common';
import { Controller, Post, Body, Req, UseInterceptors, Get } from '@nestjs/common';
import { CreateBranchDTO } from './dto';
import { BranchesService } from './branches.service';
import { HTTPInterceptor } from '../../decorators/http.interceptor';

@ApiBearerAuth(process.env.AUTHORIZATION_KEY)
@ApiTags('Branches')
@Controller('branches')
export class BranchesController {
  constructor(private readonly branchesService: BranchesService) {}

  @Post()
  @UseInterceptors(HTTPInterceptor)
  @ApiOperation({
    summary: `Create a branch`,
  })
  public async create(@Body() body: CreateBranchDTO, @Req() req: Request): Promise<IResponseHandlerParams> {
    console.log('property');
    return this.branchesService.create(body, req.headers['data']);
  }

  @Get()
  @UseInterceptors(HTTPInterceptor)
  @ApiOperation({
    summary: `Fetch a property`,
  })
  public async fetch(@Req() req: Request): Promise<IResponseHandlerParams> {
    return this.branchesService.fetch(req.headers['data']);
  }
}

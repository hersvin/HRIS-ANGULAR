import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hc-be-common';
import { HomeService } from './home.service';
import { Controller, Post, Body, Get } from '@nestjs/common';

@ApiTags('Home')
@Controller('home')
export class HomeController {
  constructor(private readonly homeService: HomeService) {}

  @Get()
  @ApiOperation({
    summary: `Fetch all created home`,
  })
  public async findAll(): Promise<IResponseHandlerParams> {
    return this.homeService.findAll();
  }
}

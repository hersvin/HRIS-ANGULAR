import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hc-be-common';
import { BrandsService } from './brands.service';
import { Controller, Post, Body, Get, Patch, Param } from '@nestjs/common';
import { CreateBrandDTO, UpdateBrandDTO } from './dto';

@ApiTags('Brands')
@Controller('brands')
export class BrandsController {
  constructor(private readonly brandsService: BrandsService) {}

  @Post()
  @ApiOperation({
    summary: `Create brand`,
  })
  public async create(@Body() body: CreateBrandDTO): Promise<IResponseHandlerParams> {
    return this.brandsService.create(body);
  }

  @Patch(':brandId')
  @ApiOperation({
    summary: `Update brand by Id`,
  })
  public async updateById(@Body() body: UpdateBrandDTO, @Param('brandId') brandId: string): Promise<IResponseHandlerParams> {
    return this.brandsService.updateById(body, brandId);
  }

  @Get()
  @ApiOperation({
    summary: `Fetch all created brands`,
  })
  public async findAll(): Promise<IResponseHandlerParams> {
    return this.brandsService.findAll();
  }
}

import { JoiPipe } from 'nestjs-joi';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hc-be-common';
import { ProductInfoService } from './product-info.service';
import { CreateProductInfoDto } from './dto/create-product-info.dto';
import { UpdateProductInfoDto } from './dto/update-product-info.dto';
import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';

@ApiBearerAuth(process.env.AUTHORIZATION_KEY)
@ApiTags('Products')
@Controller('product-info')
export class ProductInfoController {
  constructor(private readonly accountInfoService: ProductInfoService) {}

  @Post()
  public async create(@Body(JoiPipe) createAccountInfoDto: CreateProductInfoDto): Promise<IResponseHandlerParams> {
    return await this.accountInfoService.create(createAccountInfoDto);
  }

  @Get()
  public async findAll(): Promise<IResponseHandlerParams> {
    return this.accountInfoService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.accountInfoService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateAccountInfoDto: UpdateProductInfoDto) {
    return this.accountInfoService.update(+id, updateAccountInfoDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.accountInfoService.remove(+id);
  }
}

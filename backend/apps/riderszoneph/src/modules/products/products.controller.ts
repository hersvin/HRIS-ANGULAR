import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hc-be-common';
import { ProductsService } from './products.service';
import { Controller, Post, Body, Get, Param, Patch, Delete } from '@nestjs/common';
import { CreateProductDTO, UpdateProductDTO } from './dto';

@ApiBearerAuth(process.env.AUTHORIZATION_KEY)
@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @ApiOperation({
    summary: `Create product`,
  })
  public async create(@Body() body: CreateProductDTO): Promise<IResponseHandlerParams> {
    return this.productsService.create(body);
  }

  @Delete('delete-by-id/:productId')
  @ApiOperation({
    summary: `Delete product`,
  })
  public async deleteByProductId(@Param('productId') productId: string): Promise<IResponseHandlerParams> {
    return this.productsService.deleteByProductId(productId);
  }

  @Patch(':productId')
  @ApiOperation({
    summary: `Update product`,
  })
  public async updateByProductId(@Body() body: UpdateProductDTO, @Param('productId') productId: string): Promise<IResponseHandlerParams> {
    return this.productsService.updateByProductId(body, productId);
  }

  @Get()
  @ApiOperation({
    summary: `Fetch all created products`,
  })
  public async findAll(): Promise<IResponseHandlerParams> {
    return this.productsService.findAll();
  }

  @Get('by-product-id/:productId')
  @ApiOperation({
    summary: `Get product by brand id`,
  })
  public async getByProductId(@Param('productId') productId: string): Promise<IResponseHandlerParams> {
    return this.productsService.getByProductId(productId);
  }

  @Get('by-brand-id/:brandId')
  @ApiOperation({
    summary: `Get product by brand id`,
  })
  public async getByBrandId(@Param('brandId') brandId: string): Promise<IResponseHandlerParams> {
    return this.productsService.getByBrandId(brandId);
  }

  // @Get(':id')
  // findOne(@Param('id') id: string) {
  //   return this.accountInfoService.findOne(+id);
  // }

  // @Patch(':id')
  // update(@Param('id') id: string, @Body() updateAccountInfoDto: UpdateProductsDto) {
  //   return this.accountInfoService.update(+id, updateAccountInfoDto);
  // }

  // @Delete(':id')
  // remove(@Param('id') id: string) {
  //   return this.accountInfoService.remove(+id);
  // }
}

import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hc-be-common';
import { ProductsService } from './products.service';
import { Controller, Post, Body, Headers, Req } from '@nestjs/common';
import { CreateAccountDTO, LoginAccountDTO, VerifyRegisteredEmailAddressAccountDTO } from './dto';

@ApiBearerAuth(process.env.AUTHORIZATION_KEY)
@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @ApiOperation({
    summary: `Create a product`,
  })
  public async create(@Body() body: CreateAccountDTO): Promise<IResponseHandlerParams> {
    return this.productsService.create(body);
  }
}

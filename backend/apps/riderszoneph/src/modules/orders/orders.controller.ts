import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hc-be-common';
import { OrdersService } from './orders.service';
import { Controller, Post, Body, Get, Param, Patch } from '@nestjs/common';
import { CreateOrderDTO, UpdateOrderStatusDTO } from './dto';

@ApiBearerAuth(process.env.AUTHORIZATION_KEY)
@ApiTags('Orders')
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @ApiOperation({
    summary: `Create order`,
  })
  public async create(@Body() body: CreateOrderDTO): Promise<IResponseHandlerParams> {
    return this.ordersService.create(body);
  }

  @Get()
  @ApiOperation({
    summary: `Fetch all customer orders`,
  })
  public async findAll(): Promise<IResponseHandlerParams> {
    return this.ordersService.findAll();
  }

  @Get('by-status/:status')
  @ApiOperation({
    summary: `Fetch all customer orders by status`,
  })
  public async findAllByStatus(@Param('status') status: string): Promise<IResponseHandlerParams> {
    return this.ordersService.findAllByStatus(status);
  }

  @Get('by-id/:orderNo')
  @ApiOperation({
    summary: `Fetch order by order number`,
  })
  public async getOrderByOrderNo(@Param('orderNo') orderNo: string): Promise<IResponseHandlerParams> {
    return this.ordersService.getOrderByOrderNo(orderNo);
  }

  @Patch('update-status')
  @ApiOperation({
    summary: `Update the order status`,
  })
  public async updateOrderStatus(@Body() body: UpdateOrderStatusDTO): Promise<IResponseHandlerParams> {
    return this.ordersService.updateOrderStatus(body);
  }
}

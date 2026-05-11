import { HttpStatus, Injectable } from '@nestjs/common';
import { CreateOrderDTO, UpdateOrderStatusDTO } from './dto';
import {
  CODE_GENERATOR,
  IResponseHandlerParams,
  ResponseHandlerService,
  RZAccounts,
  RZAddresses,
  RZOrders,
  RZProducts,
  RZ_TRANSACTION_CONFIG,
  STATUS_CODE,
} from 'apps/hc-be-common';
import { ReturnModelType } from '@typegoose/typegoose';
import { InjectModel } from 'nestjs-typegoose';
import { isEmpty } from 'lodash';
import { nanoid } from 'nanoid';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(RZOrders) private readonly orders: ReturnModelType<typeof RZOrders>,
    @InjectModel(RZAccounts) private readonly accounts: ReturnModelType<typeof RZAccounts>,
    @InjectModel(RZAddresses) private readonly addresses: ReturnModelType<typeof RZAddresses>,
    @InjectModel(RZProducts) private readonly products: ReturnModelType<typeof RZProducts>,
  ) {}

  public async create(body: CreateOrderDTO): Promise<IResponseHandlerParams> {
    try {
      const orderId = `${new Date().getDate()}${new Date().getMonth() + 1}${new Date().getFullYear()}${CODE_GENERATOR(6)}`;

      const products = [];

      for await (const product of body.products) {
        const productInfo = await this.products.findOne({ _id: product.productId }).populate([{ path: 'brand' }]);

        const size = productInfo.sizes.find((s) => s.id === product.sizeId);
        const color = size.colors.find((c) => c.id === product.colorId);

        const productItem = {
          productId: productInfo._id,
          name: productInfo.name,
          quantity: product.quantity,

          brand: productInfo.brand.name,

          sizeId: size.id,
          sizeName: size.name,
          price: size.price,

          colorId: color.id,
          colorName: color.name,
        };

        products.push(productItem);
      }

      const orderData = await this.orders.create({
        orderNo: orderId,
        firstName: body.firstName,
        lastName: body.lastName,
        phoneNumber: body.phoneNumber,
        emailAddress: body.emailAddress,
        fullExactAddress: body.fullExactAddress,
        province: body.province,
        city: body.city,
        barangay: body.barangay,
        notes: body.notes,
        products: products,
        status: 'to-pack',
        modeOfPayment: 'cod',
        shippingFee: RZ_TRANSACTION_CONFIG.SHIPPING_FEE,
        commissionFee: RZ_TRANSACTION_CONFIG.COMMISSION_FEE,
      });

      if (body.saveInformation && body.saveInformation === 'on') {
        // save account and address
        const address = await this.addresses.insertMany([
          {
            fullExactAddress: body.fullExactAddress,
            city: body.city,
            province: body.province,
            barangay: body.barangay,
          },
        ]);
        await this.accounts.create({
          firstName: body.firstName,
          lastName: body.lastName,
          emailAddress: body.emailAddress,
          phoneNumber: body.phoneNumber,
          addresses: address,
        });
      }
      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.CREATED,
        statusCode: STATUS_CODE.DATA_CREATED,
        message: 'Order has been placed. Please standby we will contact you soon',
        data: orderData,
      });
    } catch (error) {
      return ResponseHandlerService({
        success: false,
        httpCode: HttpStatus.INTERNAL_SERVER_ERROR,
        statusCode: STATUS_CODE.INTERNAL_SERVER_ERROR,
        message: 'Unable to process your data',
        errorDetails: error,
      });
    }
  }

  public async findAll(): Promise<IResponseHandlerParams> {
    try {
      const products = await this.orders.find().sort({ createdAt: 1 }); // sort by oldest FIFO

      if (isEmpty(products)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.NOT_FOUND,
          statusCode: STATUS_CODE.NOT_FOUND,
          message: `No results found`,
        });
      }

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: STATUS_CODE.HAS_DATA,
        data: products,
      });
    } catch (error) {
      return ResponseHandlerService({
        success: false,
        httpCode: HttpStatus.INTERNAL_SERVER_ERROR,
        statusCode: STATUS_CODE.INTERNAL_SERVER_ERROR,
        message: 'Unable to process your data',
        errorDetails: error,
      });
    }
  }

  public async findAllByStatus(status: string): Promise<IResponseHandlerParams> {
    try {
      const products = await this.orders.find({ status: status }).sort({ createdAt: 1 }); // sort by oldest FIFO

      if (isEmpty(products)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.NOT_FOUND,
          statusCode: STATUS_CODE.NOT_FOUND,
          message: `No results found`,
        });
      }

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: STATUS_CODE.HAS_DATA,
        data: products,
      });
    } catch (error) {
      return ResponseHandlerService({
        success: false,
        httpCode: HttpStatus.INTERNAL_SERVER_ERROR,
        statusCode: STATUS_CODE.INTERNAL_SERVER_ERROR,
        message: 'Unable to process your data',
        errorDetails: error,
      });
    }
  }

  public async getOrderByOrderNo(orderNo: string): Promise<IResponseHandlerParams> {
    try {
      const order = await this.orders.findOne({ orderNo: orderNo });
      if (isEmpty(order)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.NOT_FOUND,
          statusCode: STATUS_CODE.NOT_FOUND,
          message: `No results found`,
        });
      }
      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: STATUS_CODE.HAS_DATA,
        data: order,
      });
    } catch (error) {
      return ResponseHandlerService({
        success: false,
        httpCode: HttpStatus.INTERNAL_SERVER_ERROR,
        statusCode: STATUS_CODE.INTERNAL_SERVER_ERROR,
        message: 'Unable to process your data',
        errorDetails: error,
      });
    }
  }

  public async updateOrderStatus(body: UpdateOrderStatusDTO): Promise<IResponseHandlerParams> {
    try {
      const order = await this.orders.findOne({ orderNo: body.orderNo });

      if (isEmpty(order)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.NOT_FOUND,
          statusCode: STATUS_CODE.NOT_FOUND,
          message: `No results found`,
        });
      }

      if (order.status === body.status) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.NOT_FOUND,
          statusCode: STATUS_CODE.NOT_FOUND,
          message: `The status is already updated`,
        });
      }

      if (body.status === 'preparing') {
        await this.products.findOneAndUpdate({ orderNo: body.orderNo }, { status: body.status }, { new: true });

        for await (const product of order.products) {
          const quantity = -product.quantity;

          const products = await this.products.findOne({ _id: product.productId });
          const sizeIndex = products.sizes.findIndex((s) => s.id === product.sizeId);
          const colorIndex = products.sizes[sizeIndex].colors.findIndex((c) => c.id === product.colorId);

          await this.products.findOneAndUpdate(
            { 'sizes.id': product.sizeId, 'sizes.colors.id': product.colorId },
            {
              $inc: { [`sizes.${sizeIndex}.colors.${colorIndex}.quantity`]: quantity },
            },
          );
        }
      }

      const updatedOrder = await this.orders.findOneAndUpdate({ orderNo: body.orderNo }, { status: body.status }, { new: true });

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: STATUS_CODE.HAS_DATA,
        data: updatedOrder,
      });
    } catch (error) {
      return ResponseHandlerService({
        success: false,
        httpCode: HttpStatus.INTERNAL_SERVER_ERROR,
        statusCode: STATUS_CODE.INTERNAL_SERVER_ERROR,
        message: 'Unable to process your data',
        errorDetails: error,
      });
    }
  }
}

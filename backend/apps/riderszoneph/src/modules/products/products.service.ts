import { HttpStatus, Injectable } from '@nestjs/common';
import { CreateProductDTO, UpdateProductDTO } from './dto';
import { IResponseHandlerParams, ResponseHandlerService, RZProducts, STATUS_CODE } from 'apps/hc-be-common';
import { ReturnModelType } from '@typegoose/typegoose';
import { InjectModel } from 'nestjs-typegoose';
import { isEmpty } from 'lodash';
import * as fs from 'fs';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ProductsService {
  constructor(@InjectModel(RZProducts) private readonly products: ReturnModelType<typeof RZProducts>) {}

  public uploadImage(fileName: string, base64String: string) {
    fs.writeFileSync(`${process.env.PRODUCT_IMAGES}/${fileName}`, base64String, { encoding: 'base64' });
  }

  public async create(body: CreateProductDTO): Promise<IResponseHandlerParams> {
    try {
      const productNameExist = await this.products.findOne({ name: body.name }, { name: 1 });

      if (!isEmpty(productNameExist)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.CONFLICT,
          statusCode: STATUS_CODE.UNPROCESSABLE_DATA,
          message: 'Product name is already exist. Please try a different name',
        });
      }

      body.sizes.map((size) => {
        size.colors = size.colors.map((color) => {
          color.mediaFiles = color.mediaFiles.map((mf: { value: string; extension: string }) => {
            const fileName = `${uuidv4()}.${mf.extension.split('/')[1]}`;
            this.uploadImage(fileName, mf.value.split(';base64,').pop());
            return {
              value: fileName,
              extension: mf.extension,
            };
          });
          return color;
        });
        return size;
      });

      const createdProduct = await this.products.create(body);
      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.CREATED,
        statusCode: STATUS_CODE.DATA_CREATED,
        message: 'Product was created',
        data: createdProduct,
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

  public async deleteByProductId(productId: string): Promise<IResponseHandlerParams> {
    try {
      await this.products.deleteOne({ _id: productId });
      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: 'DATA_DELETED',
        message: 'Product was deleted',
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

  public async updateByProductId(body: UpdateProductDTO, productId: string): Promise<IResponseHandlerParams> {
    try {
      body.sizes.map((size) => {
        size.colors = size.colors.map((color) => {
          color.mediaFiles = color.mediaFiles.map((mf: { value: string; extension: string }) => {
            let file = mf;
            if (mf.value.includes('data:')) {
              const fileName = `${uuidv4()}.${mf.extension.split('/')[1]}`;
              this.uploadImage(fileName, mf.value.split(';base64,').pop());
              file = {
                value: fileName,
                extension: mf.extension,
              };
            }
            return file;
          });
          return color;
        });
        return size;
      });

      const updatedProduct = await this.products.findOneAndUpdate({ _id: productId }, body, { new: true });
      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.CREATED,
        statusCode: STATUS_CODE.DATA_UPDATED,
        message: 'Product was updated',
        data: updatedProduct,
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
      const products = await this.products.find().sort({ createdAt: -1 });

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

  public async getByBrandId(brandId: string): Promise<IResponseHandlerParams> {
    try {
      const products = await this.products.find({ brand: brandId });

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

  public async getByProductId(productId: string): Promise<IResponseHandlerParams> {
    try {
      const product = await this.products.findOne({ _id: productId }).populate([{ path: 'brand' }]);

      if (isEmpty(product)) {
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
        data: product,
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

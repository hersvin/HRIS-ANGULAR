import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';

export class CreateOrderDTO {
  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: 'Juan' })
  readonly firstName: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: 'Dela Cruz' })
  readonly lastName: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: '+639123456789' })
  readonly phoneNumber: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: 'juandlc@email.com' })
  readonly emailAddress: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: '123 St. Monumento, Caloocan City Philippines' })
  readonly fullExactAddress: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: 'Metro Manila' })
  readonly province: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: 'Caloocan City' })
  readonly city: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: '20' })
  readonly barangay: string;

  @JoiSchema(Joi.string().required())
  @IsOptional()
  readonly notes: string;

  @JoiSchema(Joi.string().optional())
  @ApiProperty({ example: 'on' })
  readonly saveInformation: string;

  @JoiSchema(
    Joi.object()
      .keys({
        productId: Joi.string().required(),
        quantity: Joi.number().required(),
        sizeId: Joi.string().required(),
        colorId: Joi.string().required(),
      })
      .required(),
  )
  @ApiProperty({
    example: [
      {
        productId: 'd9e13589-d432-4746-b9dd-3354d2630243',
        quantity: '17',
        sizeId: 'd9e13589-d432-474-33630242',
        colorId: 'd9e13589-d432-4746-3354d2630242',
      },
    ],
  })
  readonly products: Array<{
    productId: string;
    quantity: string;
    sizeId: string;
    colorId: string;
  }>;
}

export class UpdateOrderStatusDTO {
  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: '1072022LQJ11R' })
  readonly orderNo: string;

  @JoiSchema(Joi.string().allow('preparing', 'shipped', 'completed').required())
  @ApiProperty({ example: 'preparing | shipped | cancelled |completed' })
  readonly status: 'preparing' | 'shipped' | 'cancelled' | 'completed';
}

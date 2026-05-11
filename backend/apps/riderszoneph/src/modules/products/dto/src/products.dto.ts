import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProductDTO {
  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: '#2131213211' })
  readonly code: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: 'Product name here' })
  readonly name: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: 'Description goes here' })
  readonly description: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: 'GILLE' })
  readonly brand: string;

  @JoiSchema(
    Joi.array()
      .items(
        Joi.object()
          .keys({
            name: Joi.string().required(),
            price: Joi.number().required(),
            discount: Joi.number().required(),
            colors: Joi.array()
              .items(
                Joi.object().keys({
                  name: Joi.string().required(),
                  hexCode: Joi.string().required(),
                  quantity: Joi.number().required(),
                  mediaFiles: Joi.array()
                    .items(
                      Joi.object().keys({
                        value: Joi.string().required(),
                        extension: Joi.string().required(),
                      }),
                    )
                    .required(),
                }),
              )
              .required(),
          })
          .required(),
      )
      .required(),
  )
  @ApiProperty({
    example: [
      {
        name: 'Medium',
        quantity: 10,
        price: 1500,
        discount: 0.1,
        colors: [
          {
            name: 'Plain Glossy White',
            hexCode: '#FFFDFA',
            totalAvailable: 10,
            mediaFiles: ['1654371919.jpg'],
          },
        ],
      },
    ],
  })
  readonly sizes: Array<{
    name: string;
    quantity: number;
    price: number;
    discount: number;
    colors: Array<{
      name: string;
      hexCode: string;
      totalAvailable: number;
      mediaFiles: Array<{ value: string; extension: string }>;
    }>;
  }>;
}

export class UpdateProductDTO {
  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: '#2131213211' })
  readonly code: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: 'Product name here' })
  readonly name: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: 'Description goes here' })
  readonly description: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: 'GILLE' })
  readonly brand: string;

  @JoiSchema(
    Joi.array()
      .items(
        Joi.object()
          .keys({
            name: Joi.string().required(),
            price: Joi.number().required(),
            discount: Joi.number().required(),
            colors: Joi.array()
              .items(
                Joi.object().keys({
                  name: Joi.string().required(),
                  hexCode: Joi.string().required(),
                  quantity: Joi.number().required(),
                  mediaFiles: Joi.array()
                    .items(
                      Joi.object().keys({
                        value: Joi.string().required(),
                        extension: Joi.string().required(),
                      }),
                    )
                    .required(),
                }),
              )
              .required(),
          })
          .required(),
      )
      .required(),
  )
  @ApiProperty({
    example: [
      {
        name: 'Medium',
        quantity: 10,
        price: 1500,
        discount: 0.1,
        colors: [
          {
            name: 'Plain Glossy White',
            hexCode: '#FFFDFA',
            totalAvailable: 10,
            mediaFiles: [{ value: '1654371919.jpg', extension: 'image/jpeg' }],
          },
        ],
      },
    ],
  })
  readonly sizes: Array<{
    name: string;
    quantity: number;
    price: number;
    discount: number;
    colors: Array<{
      name: string;
      hexCode: string;
      totalAvailable: number;
      mediaFiles: Array<{ value: string; extension: string }>;
    }>;
  }>;
}

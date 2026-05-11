import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';
import { ALGNExtrasGroups, ALGNVariations } from 'apps/hc-be-common';

export class CreateProductDTO {
  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: 'Iphone 13' })
  readonly name: string;

  @JoiSchema(Joi.number().optional())
  @ApiProperty({ example: 10 })
  readonly price: number;

  @JoiSchema(Joi.number().optional())
  @ApiProperty({ example: 10 })
  readonly quantity: number;

  @JoiSchema(Joi.object().optional())
  @ApiProperty({
    example: [
      {
        name: 'Small',
        price: 10,
        quantity: 10,
      },
      {
        name: 'Medium',
        price: 10,
        quantity: 10,
      },
      {
        name: 'Large',
        price: 10,
        quantity: 10,
      },
    ],
  })
  readonly variation: Array<ALGNVariations>;

  @JoiSchema(Joi.string().optional())
  @ApiProperty({ example: '7e9ee56e-aba2-4631-9173-70c9ea2f4a4c' })
  readonly variationId: string;

  @JoiSchema(Joi.string().optional())
  @ApiProperty({ example: [] })
  readonly extrasGroupsId: Array<string>;

  @JoiSchema(Joi.string().optional())
  @ApiProperty({ example: [] })
  readonly extrasGroups: Array<ALGNExtrasGroups>;
}

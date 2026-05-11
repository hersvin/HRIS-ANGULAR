import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';

export class CreateBranchDTO {
  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: 'Monumento' })
  readonly name: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: 'Selling a toys for kids' })
  readonly description: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: '14.00,-120.00' })
  readonly latLng: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: '12 Street. Manila City' })
  readonly address: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: '1234567890.jpg' })
  readonly photo: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: '1234567890.jpg' })
  readonly coverPhoto: string;
}

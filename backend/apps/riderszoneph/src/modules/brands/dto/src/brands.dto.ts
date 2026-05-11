import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';

export class CreateBrandDTO {
  @JoiSchema(Joi.array().items(Joi.string()).required())
  @ApiProperty({ example: 'Gille' })
  readonly name: string;
}

export class UpdateBrandDTO {
  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: 'Gille' })
  readonly name: string;
}

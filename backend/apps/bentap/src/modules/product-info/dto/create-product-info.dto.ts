import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProductInfoDto {
  @JoiSchema(Joi.string().required())
  @ApiProperty()
  readonly name: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty()
  readonly publicationYear?: number;
}

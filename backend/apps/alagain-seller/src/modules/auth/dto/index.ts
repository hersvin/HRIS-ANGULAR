export * from './src/create.dto';
export * from './src/verify.dto';
export * from './src/login.dto';

import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateTokenDTO {
  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: 'ecb00bb1-3c42-4290-8285-19cb84c07935' })
  readonly propertyId: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: 'ecb00bb1-3c42-4290-8285-19cb84c07935' })
  readonly branchId: string;
}

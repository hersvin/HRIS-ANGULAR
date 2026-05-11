import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';

export class FetchAccountInformationDTO {
  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: 'Juan' })
  readonly token: string;
}

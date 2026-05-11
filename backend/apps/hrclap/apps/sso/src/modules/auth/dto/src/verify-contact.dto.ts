import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';
import { JOI_MESSAGES } from 'apps/hrclap/common/constants';

export class VerifyEmailDTO {
  @JoiSchema(Joi.string().required().messages(JOI_MESSAGES))
  @ApiProperty({ example: 'ABC123' })
  readonly code: string;

  @JoiSchema(Joi.string().required().messages(JOI_MESSAGES))
  @ApiProperty({ example: '...' })
  readonly token: string;
}

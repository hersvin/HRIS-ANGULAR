import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';
import { JOI_MESSAGES } from 'apps/hc-be-common';

export class VerifyEmailOrMobileDTO {
  @JoiSchema(Joi.string().required().messages(JOI_MESSAGES))
  @ApiProperty()
  readonly code: string;

  @JoiSchema(Joi.string().required().messages(JOI_MESSAGES))
  @ApiProperty()
  readonly token: string;
}

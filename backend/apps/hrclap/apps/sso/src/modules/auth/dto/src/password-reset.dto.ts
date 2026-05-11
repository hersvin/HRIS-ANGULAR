import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';
import { JOI_MESSAGES } from 'apps/hrclap/common/constants';

export class RequestVerificationDTO {
  @JoiSchema(Joi.string().required())
  @ApiProperty()
  readonly value: string;
}

export class VerifyCodeDTO {
  @JoiSchema(Joi.string().required())
  @ApiProperty()
  readonly code: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty()
  readonly token: string;
}

export class ChangePasswordDTO {
  @JoiSchema(Joi.string().required().min(8).max(32).trim().label('Password').messages(JOI_MESSAGES))
  @ApiProperty()
  readonly password: string;

  @JoiSchema(
    Joi.string()
      .valid(Joi.ref('password'))
      .label('Confirm Password')
      .messages(JOI_MESSAGES)
      .options({ messages: { 'any.only': '{{#label}} does not match' } }),
  )
  @ApiProperty()
  readonly confirmPassword: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty()
  readonly token: string;
}

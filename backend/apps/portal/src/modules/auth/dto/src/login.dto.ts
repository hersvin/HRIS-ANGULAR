import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';
import { JOI_MESSAGES } from 'apps/hc-be-common';

export class SignInDTO {
  @JoiSchema(Joi.string().email().required().label('Email Address').messages(JOI_MESSAGES))
  @ApiProperty()
  readonly emailAddress: string;

  @JoiSchema(Joi.string().optional().label('Password').messages(JOI_MESSAGES))
  @ApiProperty()
  readonly password?: string;

  @JoiSchema(Joi.boolean().optional().label('Pre Sign In').messages(JOI_MESSAGES))
  @ApiProperty()
  readonly preSignIn?: string;
}

export class SignInConfirmInvitation {
  @JoiSchema(Joi.string().required())
  @ApiProperty()
  readonly code: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty()
  readonly token: string;
}

export class SignInProfileCompletion {
  @JoiSchema(Joi.string().required())
  @ApiProperty()
  readonly timezone: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty()
  readonly password: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty()
  readonly confirmPassword: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty()
  readonly token: string;
}

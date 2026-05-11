import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';
import { JOI_MESSAGES } from 'apps/hc-be-common';

export class RegisterDTO {
  @JoiSchema(Joi.string().min(2).max(25).required().messages(JOI_MESSAGES))
  @ApiProperty()
  readonly firstName: string;

  @JoiSchema(Joi.string().min(2).max(25).required().messages(JOI_MESSAGES))
  @ApiProperty()
  readonly lastName: string;

  @JoiSchema(Joi.string().min(2).max(32).required().email().messages(JOI_MESSAGES))
  @ApiProperty()
  readonly emailAddress: string;

  @JoiSchema(Joi.string().min(2).max(32).required().messages(JOI_MESSAGES))
  @ApiProperty()
  readonly password: string;

  @JoiSchema(Joi.string().min(2).max(32).required().messages(JOI_MESSAGES))
  @ApiProperty()
  readonly organizationName: string;

  @JoiSchema(Joi.string().min(2).max(20).required().messages(JOI_MESSAGES))
  @ApiProperty()
  readonly organizationMember: string;

  @JoiSchema(Joi.string().min(2).max(2).required().messages(JOI_MESSAGES))
  @ApiProperty()
  readonly country: string;
}

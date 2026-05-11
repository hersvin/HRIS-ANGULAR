import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';
import { JOI_MESSAGES } from 'apps/hrclap/common/constants';

export class SignInDTO {
  @JoiSchema(Joi.string().email().required().label('Email Address').messages(JOI_MESSAGES))
  @ApiProperty({ example: 'johndoe@email.com' })
  readonly emailAddress: string;

  @JoiSchema(Joi.string().optional().label('Password').messages(JOI_MESSAGES))
  @ApiProperty({ example: '1234567890' })
  readonly password?: string;
}

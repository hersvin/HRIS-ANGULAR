import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';
import { JOI_MESSAGES } from 'apps/hrclap/common/constants';

export class RegisterDTO {
  @JoiSchema(Joi.string().min(2).max(25).required().messages(JOI_MESSAGES))
  @ApiProperty({ example: 'John' })
  readonly firstName: string;

  @JoiSchema(Joi.string().min(2).max(25).required().messages(JOI_MESSAGES))
  @ApiProperty({ example: 'Doe' })
  readonly lastName: string;

  @JoiSchema(Joi.string().min(2).max(50).required().email().messages(JOI_MESSAGES))
  @ApiProperty({ example: 'johndoe@email.com' })
  readonly emailAddress: string;

  @JoiSchema(Joi.string().min(2).max(32).required().messages(JOI_MESSAGES))
  @ApiProperty({ example: '1234567890' })
  readonly password: string;
}

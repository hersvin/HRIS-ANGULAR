import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';
import { TKDCAccountGender, TKDCAccountSource } from 'apps/hc-be-common';

export class CreateAccountDTO {
  @JoiSchema(Joi.string().required())
  // @ApiProperty({ example: 'email | facebook' })
  @ApiProperty({ example: 'email' })
  readonly source: TKDCAccountSource;

  /**
   * @profilePhoto use for social media
   * */
  @JoiSchema(Joi.string().optional())
  @ApiProperty({ example: 'https://facebook.com/profile.png' })
  readonly profilePhoto: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: 'Juan' })
  readonly firstName: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: 'Dela Cruz' })
  readonly lastName: string;

  @JoiSchema(Joi.string().required())
  // @ApiProperty({ example: 'male | female' })
  @ApiProperty({ example: 'male' })
  readonly gender: TKDCAccountGender;

  @JoiSchema(Joi.string().email().required())
  @ApiProperty({ example: 'johndoe@yopmail.com' })
  readonly emailAddress: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: 'johndoe' })
  readonly idName: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: '1234567890' })
  readonly password: string;
}

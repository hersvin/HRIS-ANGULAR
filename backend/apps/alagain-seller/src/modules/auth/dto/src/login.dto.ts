import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';

export class LoginAccountDTO {
  @JoiSchema(Joi.string().email().required())
  @ApiProperty({ example: 'alagain@yopmail.com | 09123456789' })
  readonly contact: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: '1234567890' })
  readonly password: string;
}

export class LoginWithFacebookAccountDTO {
  @JoiSchema(Joi.string().email().required())
  @ApiProperty({ example: 'EAARZCt2xgwBQBALsGzZAY5MAuF0hvN1ZBQy4Cd...' })
  readonly token: string;
}

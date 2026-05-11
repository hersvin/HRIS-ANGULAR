import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';

export class CreateOrganizationInfoDTO {
  @JoiSchema(Joi.string().required())
  @ApiProperty()
  readonly accountInfoId: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty()
  readonly organizationName: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty()
  readonly organizationMember: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty()
  readonly country: string;
}

export class HeaderSessionDTO {
  @JoiSchema(Joi.string().required())
  readonly accountInfoId: string;

  @JoiSchema(Joi.string().required())
  readonly organizationId: string;

  @JoiSchema(Joi.string().required())
  readonly organizationOfficeId: string;
}

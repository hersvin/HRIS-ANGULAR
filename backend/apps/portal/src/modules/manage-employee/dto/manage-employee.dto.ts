import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';
import { JOI_MESSAGES } from 'apps/hc-be-common';

export class EmployeeDTO {
  @JoiSchema(Joi.string().required().messages(JOI_MESSAGES))
  @ApiProperty()
  readonly firstName: string;

  @JoiSchema(Joi.string().required().messages(JOI_MESSAGES))
  @ApiProperty()
  readonly lastName: string;

  @JoiSchema(Joi.string().required().email().messages(JOI_MESSAGES))
  @ApiProperty()
  readonly emailAddress: string;

  @JoiSchema(Joi.string().required().messages(JOI_MESSAGES))
  @ApiProperty()
  readonly phoneNumber: string;

  @JoiSchema(
    Joi.when('phoneNumber', {
      is: Joi.valid('phoneNumber').required(),
      otherwise: Joi.optional().allow('', null),
    }).messages(JOI_MESSAGES),
  )
  @ApiProperty()
  readonly phoneAreaCode: string;
}

export class AssociatedOrganizationDTO {
  @JoiSchema(Joi.string().optional().messages(JOI_MESSAGES))
  readonly organizationId?: string;

  @JoiSchema(Joi.string().optional().messages(JOI_MESSAGES))
  readonly organizationOfficeId?: string;
}

export class CreateEmployeeDTO {
  @JoiSchema(
    Joi.array()
      .items(
        Joi.object({
          firstName: Joi.string().required(),
          lastName: Joi.string().required(),
          emailAddress: Joi.string().required(),
        }),
      )
      .min(1)
      .required()
      .messages(JOI_MESSAGES),
  )
  @ApiProperty({
    example: [
      {
        firstName: 'John',
        lastName: 'Doe',
        emailAddress: 'jd@email.com',
      },
    ],
  })
  readonly employees: Array<EmployeeDTO>;

  @JoiSchema(Joi.string().required().messages(JOI_MESSAGES))
  readonly invitedById?: string;

  @JoiSchema(
    Joi.object({
      organizationId: Joi.string().required(),
      organizationOfficeId: Joi.string().required(),
    }).messages(JOI_MESSAGES),
  )
  @ApiProperty({
    example: {
      organizationId: '6a02e8a3-4f53-4026-808e-a88d814d37ee',
      organizationOfficeId: 'bbbf4e08-f6cb-4787-a9b9-1310b02f2543',
    },
  })
  readonly organization: AssociatedOrganizationDTO;
}

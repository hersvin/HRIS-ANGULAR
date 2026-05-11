import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAttendanceDTO {
  @JoiSchema(Joi.string().valid('clock-in', 'clock-out').required())
  @ApiProperty({
    enum: ['clock-in', 'clock-out'],
  })
  readonly action: 'clock-in' | 'clock-out';
}

export class HeaderSessionDTO {
  @JoiSchema(Joi.string().required())
  readonly accountId: string;

  @JoiSchema(Joi.string().required())
  readonly organizationId: string;

  @JoiSchema(Joi.string().required())
  readonly organizationOfficeId: string;
}

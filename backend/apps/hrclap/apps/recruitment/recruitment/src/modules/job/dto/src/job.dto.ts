import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';
import { JOI_MESSAGES } from 'apps/hrclap/common/constants';

export class CreateJobDTO {
  @JoiSchema(Joi.string().required().label('Position').messages(JOI_MESSAGES))
  @ApiProperty({ example: 'Fullstack Developer' })
  public readonly position: string;

  @JoiSchema(Joi.string().required().label('Description').messages(JOI_MESSAGES))
  @ApiProperty({ example: 'Full Job Description Duties and Responsibilities ' })
  public readonly description: string;

  @JoiSchema(Joi.string().required().label('Type').messages(JOI_MESSAGES))
  @ApiProperty({ example: 'full-time' })
  public readonly type: string;

  @JoiSchema(Joi.string().required().label('Closing Date').messages(JOI_MESSAGES))
  @ApiProperty({ example: '01/01/2023' })
  public readonly closingDate: string;

  @JoiSchema(Joi.number().required().label('Quantity').messages(JOI_MESSAGES))
  @ApiProperty({ example: 1 })
  public readonly quantity: number;
}

export class UpdateJobDTO {
  @JoiSchema(Joi.string().required().label('Position').messages(JOI_MESSAGES))
  @ApiProperty({ example: 'Fullstack Developer' })
  public readonly position: string;

  @JoiSchema(Joi.string().required().label('Description').messages(JOI_MESSAGES))
  @ApiProperty({ example: 'Full Job Description Duties and Responsibilities ' })
  public readonly description: string;

  @JoiSchema(Joi.string().required().label('Type').messages(JOI_MESSAGES))
  @ApiProperty({ example: 'full-time' })
  public readonly type: string;

  @JoiSchema(Joi.string().required().label('Closing Date').messages(JOI_MESSAGES))
  @ApiProperty({ example: '01/01/2023' })
  public readonly closingDate: string;

  @JoiSchema(Joi.number().required().label('Quantity').messages(JOI_MESSAGES))
  @ApiProperty({ example: 1 })
  public readonly quantity: number;
}

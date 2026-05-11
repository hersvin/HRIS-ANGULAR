import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';
import { JOI_MESSAGES } from 'apps/hrclap/common/constants';

export class CreateAutomationDTO {
  @JoiSchema(Joi.string().required().label('Title').messages(JOI_MESSAGES))
  @ApiProperty({ example: 'Candidate Hiring for QA Specialist' })
  public readonly title: string;

  @JoiSchema(Joi.string().optional())
  @ApiProperty({ example: 'Full Job Description Duties and Responsibilities ' })
  public readonly description: string;
}

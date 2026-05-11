import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';
import { JOI_MESSAGES } from 'apps/hrclap/common/constants';

export class CreateWorkspaceDTO {
  @JoiSchema(Joi.string().required().label('Workspace').messages(JOI_MESSAGES))
  @ApiProperty({ example: 'My Workspace' })
  public readonly name: string;

  @JoiSchema(Joi.string().required().label('Description').messages(JOI_MESSAGES))
  @ApiProperty({ example: 'This workspace is awesome' })
  public readonly description: string;
}

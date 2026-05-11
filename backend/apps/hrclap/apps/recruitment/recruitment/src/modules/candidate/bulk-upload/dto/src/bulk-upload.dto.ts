import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';
import { JOI_MESSAGES } from 'apps/hrclap/common/constants';

export class CreateBulkUploadDTO {
  @JoiSchema(Joi.string().required().label('Name').messages(JOI_MESSAGES))
  @ApiProperty({ example: 'CV from LinkedIn' })
  public readonly name: string;

  @JoiSchema(Joi.optional())
  @ApiProperty({ example: 'Some description' })
  public readonly description: string;

  @JoiSchema(Joi.required())
  @ApiProperty({ example: false })
  public readonly saveAutomatically: boolean;

  @JoiSchema(Joi.required())
  @ApiProperty({ example: false })
  public readonly notifyAfter: string;
}

export class SoftDeleteBulkUploadDTO {
  @JoiSchema(Joi.string().required().label('ids').messages(JOI_MESSAGES))
  @ApiProperty({
    example: {
      ids: ['d89c11e6-67da-45c2-859c-bde11c7b848a', 'd89c11e6-67da-45c2-859c-bde11c7b848a'],
    },
  })
  public readonly ids: Array<string>;
}

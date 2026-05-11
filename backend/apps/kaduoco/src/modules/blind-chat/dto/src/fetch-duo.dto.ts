import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';

export class FindDuoDTO {
  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: '5b424eaa-6489-4400-a45b-478a83bf73e5' })
  readonly accountId: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: ['Valorant', 'Mobile Legends'] })
  readonly tags: Array<string>;
}

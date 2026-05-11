import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';

export class CreateConversationDTO {
  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: '5b424eaa-6489-4400-a45b-478a83bf73e5' })
  readonly senderAccountId: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: '5b424eaa-6489-4400-a45b-478a83bf73e5' })
  readonly messageHeadsId: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: 'Good morning' })
  readonly text: string;
}

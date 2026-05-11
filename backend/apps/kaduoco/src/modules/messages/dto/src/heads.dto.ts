import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';
import { KDCMessagesHeadsMembers } from 'apps/hc-be-common';

export class CreateHeadDTO {
  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: 'Highschool Friends' })
  readonly title: string;

    @JoiSchema(Joi.string().required())
  @ApiProperty({ example: 'Good morning' })
  readonly message: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: '5b424eaa-6489-4400-a45b-478a83bf73e5' })
  readonly creator: string;

  @JoiSchema(Joi.string().required())
  @ApiProperty({
    example: [
      {
        account: '5b424eaa-6489-4400-a45b-478a83bf73e5',
        role: 'admin',
      },
      {
        account: '01ff879b-c8b6-4c9d-855a-2269821b61c7',
        role: 'member',
      },
    ],
  })
  readonly members: Array<KDCMessagesHeadsMembers>;
}

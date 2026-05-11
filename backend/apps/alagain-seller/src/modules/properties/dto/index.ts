import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePropertyDTO {
  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: 'Toys Producer Incs.' })
  readonly name: string;
}

export class PropertiesDTO {
  @JoiSchema(Joi.string().required())
  @ApiProperty({ example: 'a535d791-aa63-41f1-ac91-e387bc4bb8ea' })
  readonly propertyId: string;
}

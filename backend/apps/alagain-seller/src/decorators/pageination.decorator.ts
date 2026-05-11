import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const PaginationDecorator = createParamDecorator((data: unknown, ctx: ExecutionContext) => {
  const req = ctx.switchToHttp().getRequest();
  return { page: req.query?.page || DEFAULT_PAGINATION_PAGE, limit: req.query?.limit || DEFAULT_PAGINATION_LIMIT };
});

export class PaginationDecoratorDTO {
  @JoiSchema(Joi.number().min(1).required())
  @ApiProperty({ example: 2 })
  readonly page: number;

  @JoiSchema(Joi.number().min(1).required())
  @ApiProperty({ example: 20 })
  readonly limit: number;
}

const DEFAULT_PAGINATION_PAGE = 1;
const DEFAULT_PAGINATION_LIMIT = 10;

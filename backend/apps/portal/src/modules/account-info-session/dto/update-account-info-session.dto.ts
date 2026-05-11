import { PartialType } from '@nestjs/swagger';
import { CreateAccountInfoSessionDto } from './create-account-info-session.dto';

export class UpdateAccountInfoSessionDto extends PartialType(CreateAccountInfoSessionDto) {}

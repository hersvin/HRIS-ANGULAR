import { PartialType } from '@nestjs/swagger';
import { CreateOrganizationOfficeDto } from './create-organization-office.dto';

export class UpdateOrganizationOfficeDto extends PartialType(CreateOrganizationOfficeDto) {}

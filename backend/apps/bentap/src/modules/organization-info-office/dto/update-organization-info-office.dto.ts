import { PartialType } from '@nestjs/swagger';
import { CreateOrganizationInfoOfficeDto } from './create-organization-info-office.dto';

export class UpdateOrganizationInfoOfficeDto extends PartialType(CreateOrganizationInfoOfficeDto) {}

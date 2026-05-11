import { PartialType } from '@nestjs/swagger';
import { CreateOrganizationInfoDTO } from './create-organization-info.dto';

export class UpdateOrganizationInfoDto extends PartialType(CreateOrganizationInfoDTO) {}

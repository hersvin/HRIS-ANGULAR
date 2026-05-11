import { Module } from '@nestjs/common';
import { OrganizationInfoOfficeService } from './organization-info-office.service';
import { OrganizationInfoOfficeController } from './organization-info-office.controller';

@Module({
  controllers: [OrganizationInfoOfficeController],
  providers: [OrganizationInfoOfficeService]
})
export class OrganizationInfoOfficeModule {}

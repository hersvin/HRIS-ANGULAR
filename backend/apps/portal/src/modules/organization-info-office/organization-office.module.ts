import { Module } from '@nestjs/common';
import { OrganizationOfficeService } from './organization-office.service';
import { OrganizationOfficeController } from './organization-office.controller';

@Module({
  controllers: [OrganizationOfficeController],
  providers: [OrganizationOfficeService],
})
export class OrganizationOfficeModule {}

import { Account, Organization, OrganizationOffice } from 'apps/hc-be-common';
import { Module } from '@nestjs/common';
import { OrganizationService } from './organization.service';
import { OrganizationController } from './organization.controller';
import { TypegooseModule } from 'nestjs-typegoose';

@Module({
  imports: [TypegooseModule.forFeature([Account, Organization, OrganizationOffice])],
  controllers: [OrganizationController],
  providers: [OrganizationService],
})
export class OrganizationModule {}

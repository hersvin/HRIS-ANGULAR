import { AccountInfo, OrganizationInfo, OrganizationInfoOffice } from 'apps/hc-be-common';
import { Module } from '@nestjs/common';
import { OrganizationInfoService } from './organization-info.service';
import { OrganizationInfoController } from './organization-info.controller';
import { TypegooseModule } from 'nestjs-typegoose';

@Module({
  imports: [TypegooseModule.forFeature([AccountInfo, OrganizationInfo, OrganizationInfoOffice])],
  controllers: [OrganizationInfoController],
  providers: [OrganizationInfoService],
})
export class OrganizationInfoModule {}

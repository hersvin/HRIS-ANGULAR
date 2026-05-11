import { Injectable } from '@nestjs/common';
import { CreateOrganizationInfoOfficeDto } from './dto/create-organization-info-office.dto';
import { UpdateOrganizationInfoOfficeDto } from './dto/update-organization-info-office.dto';

@Injectable()
export class OrganizationInfoOfficeService {
  create(createOrganizationInfoOfficeDto: CreateOrganizationInfoOfficeDto) {
    // this.organizationInfoService.create({});
    //  @Prop({ type: Boolean, required: true })
    // isDefault: boolean;
    // /**
    //  * @isPrimary means a headquarter */
    // @Prop({ type: Boolean, required: true })
    // isPrimary: boolean;
    // @Prop({ type: Boolean, required: true })
    // isActive: boolean;
    // @Prop({ type: String, required: true })
    // name: string;
    // @Prop({ type: String, required: true })
    // address: string;
    // @Prop({ type: String, required: true })
    // country: string;
    // @Prop({ type: String, required: true })
    // stateOrProvince: string;
    // @Prop({ type: String, required: true })
    // city: string;
    // @Prop({ type: String, required: true })
    // zipCode: string;
    // @Prop({ type: String, required: true })
    // timeZone: string;
    // @Prop({ type: String, required: false, default: '' })
    // contactNumber: string;
    // @Prop({ type: String, required: false, default: '' })
    // emailAddress: string;
  }

  findAll() {
    return `This action returns all organizationInfoOffice`;
  }

  findOne(id: number) {
    return `This action returns a #${id} organizationInfoOffice`;
  }

  update(id: number, updateOrganizationInfoOfficeDto: UpdateOrganizationInfoOfficeDto) {
    return `This action updates a #${id} organizationInfoOffice`;
  }

  remove(id: number) {
    return `This action removes a #${id} organizationInfoOffice`;
  }
}

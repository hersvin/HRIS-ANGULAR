import { Injectable } from '@nestjs/common';
import { CreateOrganizationOfficeDto } from './dto/create-organization-office.dto';
import { UpdateOrganizationOfficeDto } from './dto/update-organization-office.dto';

@Injectable()
export class OrganizationOfficeService {
  create(createOrganizationOfficeDto: CreateOrganizationOfficeDto) {
    // this.organizationService.create({});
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
    return `This action returns all organizationOffice`;
  }

  findOne(id: number) {
    return `This action returns a #${id} organizationOffice`;
  }

  update(id: number, updateOrganizationOfficeDto: UpdateOrganizationOfficeDto) {
    return `This action updates a #${id} organizationOffice`;
  }

  remove(id: number) {
    return `This action removes a #${id} organizationOffice`;
  }
}

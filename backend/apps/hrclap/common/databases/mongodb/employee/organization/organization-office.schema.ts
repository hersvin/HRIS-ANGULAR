import { Prop, modelOptions } from '@typegoose/typegoose';
import { v4 as uuidv4 } from 'uuid';
import { Organization } from './organization.schema';

@modelOptions({ schemaOptions: { timestamps: true, versionKey: false, collection: 'organization-office' } })
export class OrganizationOffice {
  @Prop({
    type: String,
    default: () => uuidv4(),
  })
  _id: string;

  @Prop({ type: Boolean, required: true })
  isDefault: boolean;

  /** @isPrimary means a headquarter */
  @Prop({ type: Boolean, required: true })
  isPrimary: boolean;

  @Prop({ type: Boolean, required: true })
  isActive: boolean;

  @Prop({ type: String, required: true })
  name: string;

  @Prop({ type: String, required: false, default: '' })
  address: string;

  @Prop({ type: String, required: false, default: '' })
  country: string;

  @Prop({ type: String, required: false, default: '' })
  stateOrProvince: string;

  @Prop({ type: String, required: false, default: '' })
  city: string;

  @Prop({ type: String, required: false, default: '' })
  zipCode: string;

  @Prop({ type: String, required: false, default: '' })
  timeZone: string;

  @Prop({ type: String, required: false, default: '' })
  contactNumber: string;

  @Prop({ type: String, required: false, default: '' })
  emailAddress: string;

  @Prop({ ref: () => Organization, type: String, required: false })
  organization?: Organization;
}

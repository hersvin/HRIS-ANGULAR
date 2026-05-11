import { Prop, modelOptions } from '@typegoose/typegoose';
import { Document } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import { Role } from '../role-permission.schema';
import { OrganizationOffice } from './organization-office.schema';

export type OrganizationDocument = Organization & Document;

@modelOptions({ schemaOptions: { timestamps: true, versionKey: false, collection: 'organization' } })
export class Organization {
  @Prop({
    type: String,
    default: () => uuidv4(),
  })
  _id: string;

  @Prop({ type: Boolean, required: true })
  isDefault: boolean;

  @Prop({ type: Boolean, required: true })
  isActive: boolean;

  @Prop({ type: String, required: true })
  name: string;

  @Prop({ type: String, required: true })
  domain: string;

  @Prop({ type: String, required: true })
  totalMember: string;

  @Prop({ type: String, required: true })
  country: string;

  @Prop({ type: String, required: false, default: '' })
  logoFileName: string;

  @Prop({ type: String, required: false, default: '' })
  website: string;

  @Prop({ type: String, required: false, default: '' })
  contactNumber: string;

  @Prop({ type: String, required: false, default: '' })
  emailAddress: string;

  @Prop({ type: String, required: false, default: '' })
  description: string;

  @Prop({ ref: () => OrganizationOffice, type: Array, required: false })
  organizationOffice?: Array<OrganizationOffice>;

  @Prop({ ref: () => Role, type: Array, required: false })
  role?: Array<Role>;
}

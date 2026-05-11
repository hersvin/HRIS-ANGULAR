import { Prop, modelOptions } from '@typegoose/typegoose';
import { TContactType, TOrdinal, TVerificationStatus } from 'apps/hrclap/common/types';
import { v4 as uuidv4 } from 'uuid';
import { SSOAccount } from './account.schema';
import { SSOOrganization } from '../organization/organization.schema';

@modelOptions({ schemaOptions: { timestamps: true, versionKey: false, collection: 'sso-account-contact' } })
export class SSOAccountContact {
  @Prop({
    type: String,
    default: () => uuidv4(),
  })
  public readonly _id: string;

  @Prop({ type: String, required: true })
  public readonly ordinal: TOrdinal;

  @Prop({ type: String, required: true })
  public readonly type: TContactType;

  @Prop({ type: String, required: true })
  public readonly status: TVerificationStatus;

  @Prop({ type: String, required: true })
  public readonly value: string;

  @Prop({ type: String, default: null })
  public readonly phoneAreaCode: string;

  @Prop({ ref: () => SSOAccount, type: String, required: true })
  public readonly account: SSOAccount;

  @Prop({ ref: () => SSOOrganization, type: String, required: true })
  public readonly organization: SSOOrganization;

  @Prop({ type: Boolean, default: false })
  public readonly deleted: boolean;
}

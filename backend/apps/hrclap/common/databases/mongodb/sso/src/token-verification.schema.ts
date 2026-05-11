import { Prop, modelOptions, Ref } from '@typegoose/typegoose';
import { v4 as uuidv4 } from 'uuid';
import { SSOAccount } from './account/account.schema';
import { SSOOrganization } from './organization/organization.schema';
import { TContactType, TVerificationPurpose } from 'apps/hrclap/common/types';

@modelOptions({ schemaOptions: { timestamps: true, versionKey: false, collection: 'sso-token-verification' } })
export class SSOTokenVerification {
  @Prop({
    type: String,
    default: () => uuidv4(),
  })
  public readonly _id: string;

  @Prop({ type: String, required: true })
  public readonly code: string;

  @Prop({ type: String, required: true })
  public readonly token: string;

  @Prop({ type: String, required: true })
  public readonly type: TContactType;

  @Prop({ type: String, required: true })
  public readonly purpose: TVerificationPurpose;

  @Prop({ type: String, required: true })
  public readonly value: string;

  @Prop({ ref: () => SSOAccount, type: String, required: true })
  public readonly account: SSOAccount;

  @Prop({ ref: () => SSOOrganization, type: String, required: true })
  public readonly organization: SSOOrganization;
}

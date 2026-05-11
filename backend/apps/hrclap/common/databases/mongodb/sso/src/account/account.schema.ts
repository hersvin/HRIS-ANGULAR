import { Prop, modelOptions } from '@typegoose/typegoose';
import { v4 as uuidv4 } from 'uuid';
import { SSOOrganization } from '../organization/organization.schema';
import { RecruitmentWorkspaceSpaceSpaceAssignedAccount } from '../../../recruitment';

@modelOptions({ schemaOptions: { timestamps: true, versionKey: false, collection: 'sso-account' } })
export class SSOAccount {
  @Prop({
    type: String,
    default: () => uuidv4(),
  })
  public readonly _id: string;

  @Prop({ type: String, required: true })
  public readonly firstName: string;

  @Prop({ type: String, required: true })
  public readonly lastName: string;

  @Prop({ type: String, default: null })
  public readonly middleName: string;

  @Prop({ type: String, required: true, default: 'default-profile-photo.jpg' })
  public readonly profilePhoto: string;

  @Prop({ ref: () => SSOOrganization, type: String, required: true })
  public readonly organization: SSOOrganization;

  // /* Use for recruitment app */
  // @Prop({
  //   ref: () => RecruitmentWorkspaceSpaceSpaceAssignedAccount,
  //   foreignField: 'account',
  //   localField: '_id',
  //   // justOne: true,
  // })
  // public recruitmentWorkspaceSpaceSpaceAssignedAccount: RecruitmentWorkspaceSpaceSpaceAssignedAccount;

  @Prop({ type: Boolean, default: false })
  public readonly deleted: boolean;
}

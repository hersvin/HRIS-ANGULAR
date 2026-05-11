import { Prop, modelOptions } from '@typegoose/typegoose';
import { v4 as uuidv4 } from 'uuid';
import { SSOOrganization } from '../../../sso/src/organization/organization.schema';
import { RecruitmentWorkspace } from './workspace.schema';
import { SSOAccount } from '../../../sso';
import { RecruitmentWorkspaceSpace } from './space.schema';

@modelOptions({ schemaOptions: { timestamps: true, versionKey: false, collection: 'recruitment-workspace-space-assigned-account' } })
export class RecruitmentWorkspaceSpaceSpaceAssignedAccount {
  @Prop({
    type: String,
    default: () => uuidv4(),
  })
  public readonly _id: string;

  @Prop({ type: Boolean, default: false })
  public readonly default: boolean;

  @Prop({ ref: () => SSOOrganization, type: String, required: true })
  public readonly organization: SSOOrganization;

  @Prop({ ref: () => SSOAccount, type: String, required: true })
  public readonly account: SSOAccount;

  @Prop({ ref: () => RecruitmentWorkspace, type: String, required: true })
  public readonly workspace: RecruitmentWorkspace;

  @Prop({ ref: () => RecruitmentWorkspaceSpace, type: String, required: true })
  public readonly workspaceSpace: RecruitmentWorkspaceSpace;

  @Prop({ type: Boolean, default: false })
  public readonly deleted: boolean;
}

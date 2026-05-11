import { Prop, modelOptions } from '@typegoose/typegoose';
import { v4 as uuidv4 } from 'uuid';
import { SSOOrganization } from '../../../sso/src/organization/organization.schema';
import { RecruitmentWorkspace } from '../workspace/workspace.schema';
import { SSOAccount } from '../../../sso';

@modelOptions({ schemaOptions: { timestamps: true, versionKey: false, collection: 'recruitment-automation' } })
export class RecruitmentAutomation {
  @Prop({
    type: String,
    default: () => uuidv4(),
  })
  public readonly _id: string;

  @Prop({ type: String, required: true })
  public readonly title: string;

  @Prop({ type: String, required: true })
  public readonly description: string;

  @Prop({ type: Array, default: [] })
  public readonly actions: Array<RecruitmentAutomationAction>;

  @Prop({ type: Object, default: {} })
  public readonly settings: Array<RecruitmentAutomationSettings>;

  @Prop({ ref: () => SSOAccount, type: String, required: true })
  public readonly createdBy: SSOAccount;

  @Prop({ ref: () => RecruitmentWorkspace, type: String, required: true })
  public readonly workspace: RecruitmentWorkspace;

  @Prop({ ref: () => RecruitmentWorkspace, type: String, required: true })
  public readonly workspaceSpace: RecruitmentWorkspace;

  @Prop({ ref: () => SSOOrganization, type: String, required: true })
  public readonly organization: SSOOrganization;

  @Prop({ type: Boolean, default: false })
  public readonly deleted: boolean;
}

interface RecruitmentAutomationAction {}

interface RecruitmentAutomationSettings {}

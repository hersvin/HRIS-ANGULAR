import { Prop, modelOptions } from '@typegoose/typegoose';
import { v4 as uuidv4 } from 'uuid';
import { SSOOrganization } from '../../../sso/src/organization/organization.schema';
import { RecruitmentWorkspace } from '../workspace/workspace.schema';
import { SSOAccount } from '../../../sso';
import { RecruitmentCandidate } from '../candidate/candidate.schema';

@modelOptions({ schemaOptions: { timestamps: true, versionKey: false, collection: 'recruitment-job' } })
export class RecruitmentJob {
  @Prop({
    type: String,
    default: () => uuidv4(),
  })
  public readonly _id: string;

  @Prop({ type: String, required: true })
  public readonly position: string;

  @Prop({ type: String, required: true })
  public readonly description: string;

  @Prop({ type: String, required: true })
  public readonly type: TJobType;

  @Prop({ type: String, required: true })
  public readonly closingDate: string;

  @Prop({ type: Number, required: true })
  public readonly quantity: number;

  /* associated candidates */
  @Prop({ ref: () => RecruitmentCandidate, type: Array, default: [] })
  public readonly candidates: Array<RecruitmentCandidate>;

  /* associated automation */
  // @Prop({ ref: () => RecruitmentAutomation, type: Array, default: [] })
  // public readonly automation: RecruitmentAutomation;

  /* associated hiring stages */
  // @Prop({ ref: () => RecruitmentHiringStage, type: Array, default: [] })
  // public readonly hiringStages: RecruitmentHiringStage;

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

type TJobType = 'full-time' | 'contractor' | 'freelancer' | 'intern' | 'part-time';

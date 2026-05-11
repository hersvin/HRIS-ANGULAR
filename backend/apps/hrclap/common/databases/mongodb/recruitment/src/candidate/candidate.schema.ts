import { Prop, modelOptions } from '@typegoose/typegoose';
import { v4 as uuidv4 } from 'uuid';
import { SSOOrganization } from '../../../sso/src/organization/organization.schema';
import { RecruitmentWorkspace } from '../workspace/workspace.schema';
import { SSOAccount } from '../../../sso';
import {
  IGenericTitleDescription,
  IRecruitmentCandidateDataEducation,
  IRecruitmentCandidateDataWorkExperience,
  IGenericTypeValue,
} from 'apps/hrclap/common/interfaces';

@modelOptions({ schemaOptions: { timestamps: true, versionKey: false, collection: 'recruitment-candidate' } })
export class RecruitmentCandidate {
  @Prop({
    type: String,
    default: () => uuidv4(),
  })
  public readonly _id: string;

  /* Personal Info */
  @Prop({ type: String, required: true })
  public readonly firstName: string;

  @Prop({ type: String, default: null })
  public readonly middleName: string;

  @Prop({ type: String, required: true })
  public readonly lastName: string;

  @Prop({ type: String, default: null })
  public readonly birthDate: string;

  @Prop({ type: String, default: null })
  public readonly address: string;

  @Prop({ type: String, default: null })
  public readonly gender: string;

  @Prop({ type: Array, required: true })
  public readonly contactNumbers: Array<IGenericTypeValue>;

  @Prop({ type: Array, required: true })
  public readonly emailAddresses: Array<string>;

  @Prop({ type: Array, default: [] })
  public readonly websites: Array<IGenericTypeValue>;

  /* Professional Info */
  @Prop({ type: String, default: null })
  public readonly jobPosition: string;

  @Prop({ type: String, default: null })
  public readonly careerObjective: string;

  @Prop({ type: Array, default: [] })
  public readonly workExperience: Array<IRecruitmentCandidateDataWorkExperience>;

  @Prop({ type: Array, default: [] })
  public readonly educations: Array<IRecruitmentCandidateDataEducation>;

  /* Additional Info */
  @Prop({ type: Array, default: [] })
  public readonly skills: Array<string>;

  @Prop({ type: Array, default: [] })
  public readonly projects: Array<IGenericTitleDescription>;

  @Prop({ type: Array, default: [] })
  public readonly achievements: Array<IGenericTitleDescription>;

  @Prop({ type: Array, default: [] })
  public readonly trainingAndCertifications: Array<IGenericTitleDescription>;

  @Prop({ type: Array, default: [] })
  public readonly associations: Array<IGenericTitleDescription>;

  @Prop({ type: Array, default: [] })
  public readonly softSkills: Array<IGenericTitleDescription>;

  @Prop({ type: Array, default: [] })
  public readonly hardSkills: Array<IGenericTitleDescription>;

  @Prop({ type: Array, default: [] })
  public readonly languages: Array<string>;

  // todo: add field in a separate position because candidate can apply in a different job
  // fields: expectedJoinDate, status(hired,rejected)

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

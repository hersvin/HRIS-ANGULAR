import { Prop, modelOptions } from '@typegoose/typegoose';
import { v4 as uuidv4 } from 'uuid';
import { SSOOrganization } from '../../../sso/src/organization/organization.schema';
import { RecruitmentWorkspace } from '../workspace/workspace.schema';
import { SSOAccount } from '../../../sso';
import { IRecruitmentCandidateData } from 'apps/hrclap/common/interfaces';

@modelOptions({ schemaOptions: { timestamps: true, versionKey: false, collection: 'recruitment-candidate-bulk-upload' } })
export class RecruitmentCandidateBulkUpload {
  @Prop({
    type: String,
    default: () => uuidv4(),
  })
  public readonly _id: string;

  @Prop({ type: String, required: true })
  public readonly name: string;

  @Prop({ type: String, default: null })
  public readonly description: string;

  @Prop({ type: Boolean, required: true })
  public readonly saveAutomatically: boolean;

  @Prop({ type: Boolean, required: true })
  public readonly notifyAfter: boolean;

  @Prop({ type: Array, default: [] })
  public readonly files: Array<IRecruitmentCandidateBulkUploadFile>;

  @Prop({ ref: () => SSOAccount, type: String, required: true })
  public readonly createdBy: SSOAccount;

  @Prop({ ref: () => RecruitmentWorkspace, type: String, required: true })
  public readonly workspace: RecruitmentWorkspace;

  @Prop({ ref: () => RecruitmentWorkspace, type: String, required: true })
  public readonly workspaceSpace: RecruitmentWorkspace;

  @Prop({ ref: () => SSOOrganization, type: String, required: true })
  public readonly organization: SSOOrganization;

  @Prop({ type: String, default: 'draft' })
  public readonly status: 'draft' | 'stop' | 'paused' | 'processing' | 'completed';

  @Prop({ type: Boolean, default: false })
  public readonly deleted: boolean;
}

interface IRecruitmentCandidateBulkUploadFile {
  id: string;
  originalFileName: string;
  fileName: string;
  uploadStatus: TRecruitmentCandidateBulkUploadFileStatus;
  extractionStatus: TRecruitmentCandidateBulkUploadFileStatus;
  extractionStatusMessage: string;
  value: IRecruitmentCandidateData;
  candidateId: string;
  uploadCreatedAt: string;
  extractionCreatedAt: string;
}

type TRecruitmentCandidateBulkUploadFileStatus = 'success' | 'failed' | 'processing';

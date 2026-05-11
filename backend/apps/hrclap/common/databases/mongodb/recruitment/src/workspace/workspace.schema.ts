import { Prop, modelOptions } from '@typegoose/typegoose';
import { v4 as uuidv4 } from 'uuid';
import { SSOOrganization } from '../../../sso/src/organization/organization.schema';
import { RecruitmentWorkspaceSpace } from './space.schema';

@modelOptions({ schemaOptions: { timestamps: true, versionKey: false, collection: 'recruitment-workspace' } })
export class RecruitmentWorkspace {
  @Prop({
    type: String,
    default: () => uuidv4(),
  })
  public readonly _id: string;

  @Prop({ type: String, default: 'default-logo.jpg' })
  public readonly logo: string;

  @Prop({ type: String, required: true })
  public readonly name: string;

  @Prop({ type: String, default: null })
  public readonly description: string;

  @Prop({ ref: () => SSOOrganization, type: String, required: true })
  public readonly organization: SSOOrganization;

  /* associated child */
  // @Prop({
  //   ref: () => RecruitmentWorkspaceSpace,
  //   type: Array,
  // })
  // public workspaceSpace: Array<RecruitmentWorkspaceSpace>;

  @Prop({ type: Boolean, default: false })
  public readonly deleted: boolean;
}

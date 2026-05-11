import { Prop, modelOptions } from '@typegoose/typegoose';
import { v4 as uuidv4 } from 'uuid';

@modelOptions({ schemaOptions: { timestamps: true, versionKey: false, collection: 'sso-organization' } })
export class SSOOrganization {
  @Prop({
    type: String,
    default: () => uuidv4(),
  })
  public readonly _id: string;

  @Prop({ type: String, default: 'default-logo.jpg' })
  public readonly logo: string;

  @Prop({ type: String, default: 'default-cover-photo.jpg' })
  public readonly coverPhoto: string;

  @Prop({ type: String, required: true })
  public readonly name: string;

  @Prop({ type: String, default: null })
  public readonly description: string;

  @Prop({ type: String, default: null })
  public readonly emailAddress: string;

  @Prop({ type: Number, default: null })
  public readonly contactNumber: string;

  @Prop({ type: String, default: null })
  public readonly address: string;

  @Prop({ type: String, default: null })
  public readonly website: string;

  @Prop({ type: String, default: null })
  public readonly country: string;

  @Prop({ type: Number, default: 0 })
  public readonly totalEmployee: string;

  @Prop({ type: Boolean, default: false })
  public readonly deleted: boolean;
}

// TODO
// import { Prop, modelOptions } from '@typegoose/typegoose';
// import { v4 as uuidv4 } from 'uuid';
// import { SSOOrganization } from '../../../sso/src/organization/organization.schema';

// @modelOptions({ schemaOptions: { timestamps: true, versionKey: false, collection: 'recruitment-billing-usage' } })
// export class RecruitmentBillingUsage {
//   @Prop({
//     type: String,
//     default: () => uuidv4(),
//   })
//   public readonly _id: string;

//   @Prop({ type: String, required: true })
//   public readonly name: string;

//   @Prop({ ref: () => SSOOrganization, type: String, required: true })
//   public readonly organization: SSOOrganization;
// }

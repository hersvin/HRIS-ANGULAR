import { Prop, modelOptions, Ref } from '@typegoose/typegoose';

import { v4 as uuidv4 } from 'uuid';

@modelOptions({ schemaOptions: { timestamps: true, versionKey: false, collection: 'role-permission' } })
export class Role {
  @Prop({
    type: String,
    default: () => uuidv4(),
  })
  _id: string;

  @Prop({ type: String, required: false })
  name: string;

  @Prop({ type: String, required: false })
  permission: string;
}

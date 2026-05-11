import { Prop, modelOptions } from '@typegoose/typegoose';
import { TStatus } from '../../../../../../types';
import { v4 as uuidv4 } from 'uuid';

@modelOptions({ schemaOptions: { timestamps: true, versionKey: false, collection: 'attendance' } })
export class Attendance {
  @Prop({
    type: String,
    default: () => uuidv4(),
  })
  _id: string;

  @Prop({ type: String, required: true })
  name: string;

  @Prop({ type: String, required: true })
  isDefault: string;

  @Prop({ type: String, required: true })
  workingHours: string;

  @Prop({ type: String, required: true, default: 'active' })
  status: TStatus;

  @Prop({ type: Array, required: true })
  workingHours: string;
}

interface ISchedule {
  total: number;
}

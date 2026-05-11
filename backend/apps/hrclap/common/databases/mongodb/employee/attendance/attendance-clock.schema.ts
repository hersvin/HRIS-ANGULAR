import { Prop, modelOptions } from '@typegoose/typegoose';
import { TAttendanceAction } from '../../../../../../types';
import { v4 as uuidv4 } from 'uuid';

@modelOptions({ schemaOptions: { timestamps: true, versionKey: false, collection: 'attendance-clock' } })
export class AttendanceClock {
  @Prop({
    type: String,
    default: () => uuidv4(),
  })
  _id: string;

  @Prop({ type: String, required: true })
  clockInTime: string;

  @Prop({ type: String, required: true })
  clockInLocation: string;

  @Prop({ type: String, required: true })
  clockOutTime: string;

  @Prop({ type: String, required: true })
  clockOutLocation: string;

  @Prop({ type: String, required: true })
  note: string;

  @Prop({ type: String, required: true })
  action: TAttendanceAction;
}

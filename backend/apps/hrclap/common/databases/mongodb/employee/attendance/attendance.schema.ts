import { Prop, modelOptions } from '@typegoose/typegoose';
import { TAttendanceStatus } from '../../../../../../types';
import { v4 as uuidv4 } from 'uuid';
import { AttendanceClock } from './attendance-clock.schema';

@modelOptions({ schemaOptions: { timestamps: true, versionKey: false, collection: 'attendance' } })
export class Attendance {
  @Prop({
    type: String,
    default: () => uuidv4(),
  })
  _id: string;

  @Prop({ type: String, required: true })
  date: string;

  @Prop({ type: String, required: true, default: 'pending' })
  status: TAttendanceStatus;

  @Prop({ ref: () => AttendanceClock, type: Array, required: false })
  attendanceClock?: Array<AttendanceClock>;
}

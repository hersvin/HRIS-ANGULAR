import { Module } from '@nestjs/common';
import { TypegooseModule } from 'nestjs-typegoose';
import { AttendanceService } from './attendance.service';
import { AttendanceController } from './attendance.controller';
import { Attendance, AttendanceClock } from 'apps/hc-be-common';

@Module({
  imports: [TypegooseModule.forFeature([Attendance, AttendanceClock])],
  controllers: [AttendanceController],
  providers: [AttendanceService],
})
export class AttendanceModule {}

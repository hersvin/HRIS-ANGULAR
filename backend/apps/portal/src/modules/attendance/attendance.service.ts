import {
  Account,
  Attendance,
  AttendanceClock,
  IResponseHandlerParams,
  Organization,
  OrganizationOffice,
  ResponseHandlerService,
  STATUS_CODE,
} from 'apps/hc-be-common';
import { HttpStatus, Injectable } from '@nestjs/common';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { CreateAttendanceDTO, HeaderSessionDTO } from './dto/create-attendance.dto';
import { InjectModel } from 'nestjs-typegoose';
import { ReturnModelType } from '@typegoose/typegoose';
import * as momentTimezone from 'moment-timezone';

@Injectable()
export class AttendanceService {
  constructor(
    @InjectModel(Attendance) private readonly attendance: ReturnModelType<typeof Attendance>,
    @InjectModel(AttendanceClock) private readonly attendanceClock: ReturnModelType<typeof AttendanceClock>,
  ) {}

  public async create(body: CreateAttendanceDTO): Promise<IResponseHandlerParams> {
    // Attendance should be dynamic
    // - Attendance
    //    - Time in --- ****
    //    - Break (range)
    //    - **** --- Time out

    let attendanceClock = null;

    let attendancePayload = {};
    let attendanceClockPayload = {};
    const dateTimeNow = momentTimezone().tz('UTC').format();
    if (body.action == 'clock-in') {
      attendanceClockPayload = {
        clockInTime: dateTimeNow,
        clockInLocation: 'In my offoce',
        clockOutTime: 'N/A',
        clockOutLocation: 'N/A',
        note: 'This is a time in',
        action: 'clock-in',
      };

      attendanceClock = await this.attendanceClock.insertMany([attendanceClockPayload]);
      console.log('attendancePayload', attendancePayload);

      attendancePayload = {
        date: dateTimeNow,
        status: 'pending',
        attendanceClock: attendanceClock,
      };
    }
    if (body.action == 'clock-out') {
      attendanceClockPayload = {
        clockInTime: 'N/A',
        clockInLocation: 'N/A',
        clockOutTime: dateTimeNow,
        clockOutLocation: 'In my office',
        note: 'This is message',
        action: 'clock-out',
      };

      attendanceClock = await this.attendanceClock.insertMany([attendanceClockPayload]);

      attendancePayload = {
        date: dateTimeNow,
        status: 'pending',
        attendanceClock: attendanceClock,
      };
    }

    console.log('attendancePayload', attendancePayload);

    const attendance = await this.attendance.create([attendancePayload]);

    return ResponseHandlerService({
      success: true,
      httpCode: HttpStatus.OK,
      message: 'OK',
      data: attendance,
    });
  }

  public async findAll(headerSession: HeaderSessionDTO): Promise<IResponseHandlerParams> {
    return ResponseHandlerService({
      success: true,
      httpCode: HttpStatus.OK,
      statusCode: STATUS_CODE.HAS_DATA,
    });
  }

  findOne(id: number) {
    return `This action returns a #${id} organization`;
  }

  update(id: number, updateOrganizationDto: UpdateOrganizationDto) {
    return `This action updates a #${id} organization`;
  }

  remove(id: number) {
    return `This action removes a #${id} organization`;
  }
}

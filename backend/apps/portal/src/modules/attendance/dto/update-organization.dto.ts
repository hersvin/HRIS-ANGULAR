import { PartialType } from '@nestjs/swagger';
import { CreateAttendanceDTO } from './create-attendance.dto';

export class UpdateOrganizationDto extends PartialType(CreateAttendanceDTO) {}

import { JoiPipe } from 'nestjs-joi';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hc-be-common';
import { HTTPInterceptor } from '../../decorators/http.interceptor';
import { AttendanceService } from './attendance.service';
import { Controller, Get, Post, Body, UseInterceptors } from '@nestjs/common';
import { CreateAttendanceDTO, HeaderSessionDTO } from './dto/create-attendance.dto';
import { HeaderSession } from '../../decorators/header-session-decorator';

@ApiTags('Attendance')
@Controller('attendance')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post()
  @ApiOperation({
    summary: `Submit attendance log`,
  })
  create(@Body() body: CreateAttendanceDTO): Promise<IResponseHandlerParams> {
    return this.attendanceService.create(body);
  }

  @Get()
  @UseInterceptors(HTTPInterceptor)
  @ApiOperation({
    summary: `Fetch all attendance`,
  })
  public async fetchAll(@HeaderSession(JoiPipe) headerSession: HeaderSessionDTO): Promise<IResponseHandlerParams> {
    console.log('headerSession ', headerSession);
    return this.attendanceService.findAll(headerSession);
  }

  // @Get(':id')
  // findOne(@Param('id') id: string) {
  //   return this.organizationService.findOne(+id);
  // }

  // @Patch(':id')
  // update(@Param('id') id: string, @Body() updateOrganizationDto: UpdateOrganizationDto) {
  //   return this.organizationService.update(+id, updateOrganizationDto);
  // }

  // @Delete(':id')
  // remove(@Param('id') id: string) {
  //   return this.organizationService.remove(+id);
  // }
}

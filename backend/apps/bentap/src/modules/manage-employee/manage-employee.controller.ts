import { JoiPipe } from 'nestjs-joi';
import { IResponseHandlerParams } from 'apps/hc-be-common';
import { CreateEmployeeDTO } from './dto/manage-employee.dto';
import { ManageEmployeeService } from './manage-employee.service';
import { HeaderSession } from '../../decorators/header-session-decorator';
import { UpdateManageEmployeeDto } from './dto/update-manage-employee.dto';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, HttpStatus, HttpCode } from '@nestjs/common';
import { HeaderSessionDTO } from '../organization-info/dto/create-organization-info.dto';
import { HTTPInterceptor } from '../../decorators/http.interceptor';

@ApiBearerAuth(process.env.AUTHORIZATION_KEY)
@ApiTags('Manage Employee')
@Controller('manage-employee')
export class ManageEmployeeController {
  constructor(private readonly manageEmployeeService: ManageEmployeeService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(HTTPInterceptor)
  @ApiOperation({
    summary: `Create employee information in single or bulk`,
  })
  public async create(@Body() body: CreateEmployeeDTO, @HeaderSession(JoiPipe) headerSession: HeaderSessionDTO): Promise<IResponseHandlerParams> {
    return await this.manageEmployeeService.create(body, headerSession);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(HTTPInterceptor)
  @ApiOperation({
    summary: `Fetch all the employee`,
  })
  public async findAll(@HeaderSession(JoiPipe) headerSession: HeaderSessionDTO): Promise<IResponseHandlerParams> {
    return await this.manageEmployeeService.findAll(headerSession);
  }

  // @Get(':id')
  // findOne(@Param('id') id: string) {
  //   return this.manageEmployeeService.findOne(+id);
  // }

  // @Patch(':id')
  // update(@Param('id') id: string, @Body() updateManageEmployeeDto: UpdateManageEmployeeDto) {
  //   return this.manageEmployeeService.update(+id, updateManageEmployeeDto);
  // }

  // @Delete(':id')
  // remove(@Param('id') id: string) {
  //   return this.manageEmployeeService.remove(+id);
  // }
}

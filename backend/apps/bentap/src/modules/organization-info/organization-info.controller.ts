import { JoiPipe } from 'nestjs-joi';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hc-be-common';
import { HTTPInterceptor } from '../../decorators/http.interceptor';
import { OrganizationInfoService } from './organization-info.service';
import { UpdateOrganizationInfoDto } from './dto/update-organization-info.dto';
import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, Query, Req } from '@nestjs/common';
import { CreateOrganizationInfoDTO, HeaderSessionDTO } from './dto/create-organization-info.dto';
import { HeaderSession } from '../../decorators/header-session-decorator';

@ApiTags('Organization Information')
@Controller('organization-info')
export class OrganizationInfoController {
  constructor(private readonly organizationInfoService: OrganizationInfoService) {}

  // @Post()
  // @ApiOperation({
  //   summary: `Create new organization`,
  // })
  // create(@Body() createOrganizationInfoDto: CreateOrganizationInfoDTO) {
  //   return this.organizationInfoService.create(createOrganizationInfoDto);
  // }

  @Get()
  @UseInterceptors(HTTPInterceptor)
  @ApiOperation({
    summary: `Fetch all created organization`,
  })
  public async fetchAll(@HeaderSession(JoiPipe) headerSession: HeaderSessionDTO): Promise<IResponseHandlerParams> {
    console.log('headerSession ', headerSession);
    return this.organizationInfoService.findAll(headerSession);
  }

  // @Get(':id')
  // findOne(@Param('id') id: string) {
  //   return this.organizationInfoService.findOne(+id);
  // }

  // @Patch(':id')
  // update(@Param('id') id: string, @Body() updateOrganizationInfoDto: UpdateOrganizationInfoDto) {
  //   return this.organizationInfoService.update(+id, updateOrganizationInfoDto);
  // }

  // @Delete(':id')
  // remove(@Param('id') id: string) {
  //   return this.organizationInfoService.remove(+id);
  // }
}

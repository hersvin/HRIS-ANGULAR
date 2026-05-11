import { JoiPipe } from 'nestjs-joi';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hc-be-common';
import { HTTPInterceptor } from '../../decorators/http.interceptor';
import { OrganizationService } from './organization.service';
import { Controller, Get, UseInterceptors } from '@nestjs/common';
import { HeaderSessionDTO } from './dto/create-organization.dto';
import { HeaderSession } from '../../decorators/header-session-decorator';

@ApiTags('Organization')
@Controller('organization')
export class OrganizationController {
  constructor(private readonly organizationService: OrganizationService) {}

  // @Post()
  // @ApiOperation({
  //   summary: `Create new organization`,
  // })
  // create(@Body() createOrganizationDto: CreateOrganizationDTO) {
  //   return this.organizationService.create(createOrganizationDto);
  // }

  @Get()
  @UseInterceptors(HTTPInterceptor)
  @ApiOperation({
    summary: `Fetch all created organization`,
  })
  public async fetchAll(@HeaderSession(JoiPipe) headerSession: HeaderSessionDTO): Promise<IResponseHandlerParams> {
    console.log('headerSession ', headerSession);
    return this.organizationService.findAll(headerSession);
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

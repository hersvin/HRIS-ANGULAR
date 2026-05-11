import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { OrganizationInfoOfficeService } from './organization-info-office.service';
import { CreateOrganizationInfoOfficeDto } from './dto/create-organization-info-office.dto';
import { UpdateOrganizationInfoOfficeDto } from './dto/update-organization-info-office.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiBearerAuth(process.env.AUTHORIZATION_KEY)
@ApiTags('Organization Information - Office')
@Controller('organization-info-office')
export class OrganizationInfoOfficeController {
  constructor(private readonly organizationInfoOfficeService: OrganizationInfoOfficeService) {}

  @Post()
  create(@Body() createOrganizationInfoOfficeDto: CreateOrganizationInfoOfficeDto) {
    return this.organizationInfoOfficeService.create(createOrganizationInfoOfficeDto);
  }

  @Get()
  findAll() {
    return this.organizationInfoOfficeService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.organizationInfoOfficeService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateOrganizationInfoOfficeDto: UpdateOrganizationInfoOfficeDto) {
    return this.organizationInfoOfficeService.update(+id, updateOrganizationInfoOfficeDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.organizationInfoOfficeService.remove(+id);
  }
}

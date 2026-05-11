import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { OrganizationOfficeService } from './organization-office.service';
import { CreateOrganizationOfficeDto } from './dto/create-organization-office.dto';
import { UpdateOrganizationOfficeDto } from './dto/update-organization-office.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiBearerAuth(process.env.AUTHORIZATION_KEY)
@ApiTags('Organization Office')
@Controller('organization-office')
export class OrganizationOfficeController {
  constructor(private readonly organizationOfficeService: OrganizationOfficeService) {}

  @Post()
  create(@Body() createOrganizationOfficeDto: CreateOrganizationOfficeDto) {
    return this.organizationOfficeService.create(createOrganizationOfficeDto);
  }

  @Get()
  findAll() {
    return this.organizationOfficeService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.organizationOfficeService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateOrganizationOfficeDto: UpdateOrganizationOfficeDto) {
    return this.organizationOfficeService.update(+id, updateOrganizationOfficeDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.organizationOfficeService.remove(+id);
  }
}

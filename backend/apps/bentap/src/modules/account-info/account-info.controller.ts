import { JoiPipe } from 'nestjs-joi';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hc-be-common';
import { AccountInfoService } from './account-info.service';
import { CreateAccountInfoDto } from './dto/create-account-info.dto';
import { UpdateAccountInfoDto } from './dto/update-account-info.dto';
import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';

@ApiBearerAuth(process.env.AUTHORIZATION_KEY)
@ApiTags('Account Information')
@Controller('account-info')
export class AccountInfoController {
  constructor(private readonly accountInfoService: AccountInfoService) {}

  @Post()
  public async create(@Body(JoiPipe) createAccountInfoDto: CreateAccountInfoDto): Promise<IResponseHandlerParams> {
    return await this.accountInfoService.create(createAccountInfoDto);
  }

  @Get()
  public async findAll(): Promise<IResponseHandlerParams> {
    return this.accountInfoService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.accountInfoService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateAccountInfoDto: UpdateAccountInfoDto) {
    return this.accountInfoService.update(+id, updateAccountInfoDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.accountInfoService.remove(+id);
  }
}

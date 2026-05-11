import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { AccountInfoSessionService } from './account-info-session.service';
import { CreateAccountInfoSessionDto } from './dto/create-account-info-session.dto';
import { UpdateAccountInfoSessionDto } from './dto/update-account-info-session.dto';

@Controller('account-info-session')
export class AccountInfoSessionController {
  constructor(private readonly accountInfoSessionService: AccountInfoSessionService) {}

  @Post()
  create(@Body() createAccountInfoSessionDto: CreateAccountInfoSessionDto) {
    return this.accountInfoSessionService.create(createAccountInfoSessionDto);
  }

  @Get()
  findAll() {
    return this.accountInfoSessionService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.accountInfoSessionService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateAccountInfoSessionDto: UpdateAccountInfoSessionDto) {
    return this.accountInfoSessionService.update(+id, updateAccountInfoSessionDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.accountInfoSessionService.remove(+id);
  }
}

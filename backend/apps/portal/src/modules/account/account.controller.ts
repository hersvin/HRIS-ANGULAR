import { JoiPipe } from 'nestjs-joi';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hc-be-common';
import { AccountService } from './account.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';

@ApiBearerAuth(process.env.AUTHORIZATION_KEY)
@ApiTags('Account')
@Controller('account')
export class AccountController {
  constructor(private readonly accountService: AccountService) {}

  @Post()
  public async create(@Body(JoiPipe) createAccountDto: CreateAccountDto): Promise<IResponseHandlerParams> {
    return await this.accountService.create(createAccountDto);
  }

  @Get()
  public async findAll(): Promise<IResponseHandlerParams> {
    return this.accountService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.accountService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateAccountDto: any) {
    return this.accountService.update(+id, updateAccountDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.accountService.remove(+id);
  }
}

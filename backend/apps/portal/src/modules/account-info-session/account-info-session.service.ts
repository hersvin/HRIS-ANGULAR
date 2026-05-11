import { Injectable } from '@nestjs/common';
import { CreateAccountInfoSessionDto } from './dto/create-account-info-session.dto';
import { UpdateAccountInfoSessionDto } from './dto/update-account-info-session.dto';

@Injectable()
export class AccountInfoSessionService {
  create(createAccountInfoSessionDto: CreateAccountInfoSessionDto) {
    return 'This action adds a new accountInfoSession';
  }

  findAll() {
    return `This action returns all accountInfoSession`;
  }

  findOne(id: number) {
    return `This action returns a #${id} accountInfoSession`;
  }

  update(id: number, updateAccountInfoSessionDto: UpdateAccountInfoSessionDto) {
    return `This action updates a #${id} accountInfoSession`;
  }

  remove(id: number) {
    return `This action removes a #${id} accountInfoSession`;
  }
}

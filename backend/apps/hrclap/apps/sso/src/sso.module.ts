import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { TypegooseModule } from 'nestjs-typegoose';
import { HttpExceptionFilter } from 'apps/hrclap/common/decorators';

import { AuthModule } from './modules/auth/auth.module';
import { AccountModule } from './modules/account/account.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: `.env.hrclap-sso`,
    }),
    TypegooseModule.forRoot(process.env.MONGODB_URL),
    AuthModule,
    AccountModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
  ],
})
export class SSOModule {}

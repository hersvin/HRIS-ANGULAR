import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { TypegooseModule } from 'nestjs-typegoose';
import { HttpExceptionFilter } from './decorators/http-exception.filter';
import { AuthModule } from './modules/auth/auth.module';
import { AccountsModule } from './modules/accounts/accounts.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: `.env.alagain-buyer`,
    }),
    TypegooseModule.forRoot(process.env.MONGODB_URL),
    AuthModule,
    AccountsModule
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
  ],
})
export class AlagainBuyerModule {}

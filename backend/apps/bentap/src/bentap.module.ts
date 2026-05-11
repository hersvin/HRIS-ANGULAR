import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './modules/auth/auth.module';
import { HttpExceptionFilter } from './decorators/http-exception.filter';
import { OrganizationInfoModule } from './modules/organization-info/organization-info.module';
import { ManageEmployeeModule } from './modules/manage-employee/manage-employee.module';
import { TypegooseModule } from 'nestjs-typegoose';
import { ProductInfoModule } from './modules/product-info/product-info.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: `.env.bentap`,
    }),
    TypegooseModule.forRoot(process.env.MONGODB_URL),
    ProductInfoModule,
    // AuthModule,
    // AccountInfoModule,
    // OrganizationInfoModule,
    // ManageEmployeeModule,
    // OrganizationInfoOfficeModule,
    // AccountInfoSessionModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
  ],
})
export class BentapModule {}

import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './modules/auth/auth.module';
import { HttpExceptionFilter } from './decorators/http-exception.filter';
import { OrganizationModule } from './modules/organization/organization.module';
import { ManageEmployeeModule } from './modules/manage-employee/manage-employee.module';
import { TypegooseModule } from 'nestjs-typegoose';
import { Account } from 'apps/hc-be-common';
import { AttendanceModule } from './modules/attendance/attendance.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: `.env.portal`,
    }),
    TypegooseModule.forRoot(process.env.MONGODB_URL),
    AuthModule,
    Account,
    OrganizationModule,
    ManageEmployeeModule,
    AttendanceModule,
    // OrganizationOfficeModule,
    // AccountSessionModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
  ],
})
export class PortalModule {}

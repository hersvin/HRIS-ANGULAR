import { Module } from '@nestjs/common';
import { TypegooseModule } from 'nestjs-typegoose';
import { AOTAcademics, AOTAccounts, AOTVerificationLogs } from 'apps/hc-be-common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';

@Module({
  imports: [TypegooseModule.forFeature([AOTAccounts, AOTAcademics, AOTVerificationLogs])],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}

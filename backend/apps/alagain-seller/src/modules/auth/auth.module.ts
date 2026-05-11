import { Module } from '@nestjs/common';
import { TypegooseModule } from 'nestjs-typegoose';
import { ALGNAccounts, ALGNBranches, ALGNProperties, ALGNVerificationLogs } from 'apps/hc-be-common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';

@Module({
  imports: [TypegooseModule.forFeature([ALGNAccounts, ALGNVerificationLogs, ALGNProperties, ALGNBranches])],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}

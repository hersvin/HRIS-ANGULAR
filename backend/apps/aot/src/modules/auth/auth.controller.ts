import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hc-be-common';
import { AuthService } from './auth.service';
import { Controller, Post, Body, Req, Get, Param } from '@nestjs/common';
import { CreateAccountDTO, LoginAccountDTO, VerifyRegisteredEmailAddressAccountDTO } from './dto';

@ApiBearerAuth(process.env.AUTHORIZATION_KEY)
@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signin')
  @ApiOperation({
    summary: `Login account`,
  })
  public async signIn(@Body() body: LoginAccountDTO, @Req() request: Request): Promise<IResponseHandlerParams> {
    return this.authService.signIn(body, request);
  }

  @Post('signup/email')
  @ApiOperation({
    summary: `Create an account using email`,
  })
  public async signUpWithEmail(@Body() body: CreateAccountDTO): Promise<IResponseHandlerParams> {
    return await this.authService.signUpWithEmail(body);
  }

  @Post('signup/email/verify')
  @ApiOperation({
    summary: `Verify registered email address`,
  })
  public async verifyEmailAddress(@Body() body: VerifyRegisteredEmailAddressAccountDTO): Promise<IResponseHandlerParams> {
    return await this.authService.verifyRegisteredEmailAddress(body);
  }
}

import { Controller, Post, Body, SetMetadata, Req, HttpCode, HttpStatus, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hc-be-common';
import { JoiPipe } from 'nestjs-joi';
import { AuthService } from './auth.service';
import { SignInDTO, SignInConfirmInvitation, SignInProfileCompletion } from './dto/src/login.dto';
import { RequestVerificationDTO, RegisterDTO, VerifyEmailOrMobileDTO, VerifyCodeDTO, ChangePasswordDTO } from './dto';

@ApiBearerAuth(process.env.AUTHORIZATION_KEY)
@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // @SetMetadata('roles', ['admin'])
  @Post('signin')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: `Account login using email and password`,
  })
  public async signIn(@Body(JoiPipe) body: SignInDTO, @Req() req: Request): Promise<IResponseHandlerParams> {
    return await this.authService.signIn(body, req['useragent']['source']);
  }

  @Post('signin/confirm-invitation')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: `Confirm invitation - Verify Code`,
  })
  public async signInConfirmInvitation(@Body(JoiPipe) body: SignInConfirmInvitation): Promise<IResponseHandlerParams> {
    return await this.authService.signInConfirmInvitation(body);
  }

  @Post('signin/profile-completion')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: `Profile completion`,
  })
  public async signInProfileCompletion(@Body(JoiPipe) body: SignInProfileCompletion, @Req() req: Request): Promise<IResponseHandlerParams> {
    return await this.authService.signInProfileCompletion(body, req['useragent']['source']);
  }

  @Post('signup')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: `Creation of account information and organization`,
  })
  public async signUp(@Body(JoiPipe) body: RegisterDTO): Promise<IResponseHandlerParams> {
    return await this.authService.signUp(body);
  }

  @Post('signup/verify')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: `Verify contact either email or mobile`,
  })
  public async verifySignUp(@Body(JoiPipe) body: VerifyEmailOrMobileDTO): Promise<IResponseHandlerParams> {
    return await this.authService.verifySignUp(body);
  }

  @Post('password-reset')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: `Request verification code for forgot password`,
  })
  public async requestPasswordResetToken(@Body(JoiPipe) body: RequestVerificationDTO): Promise<IResponseHandlerParams> {
    return await this.authService.requestPasswordResetCode(body);
  }

  @Post('password-reset/verify')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: `Verify password reset code`,
  })
  public async verifyPasswordResetCode(@Body(JoiPipe) body: VerifyCodeDTO): Promise<IResponseHandlerParams> {
    return await this.authService.verifyPasswordResetCode(body);
  }

  @Patch('password-reset/change-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: `Verify password reset code`,
  })
  public async changePassword(@Body(JoiPipe) body: ChangePasswordDTO): Promise<IResponseHandlerParams> {
    return await this.authService.changePassword(body);
  }
}

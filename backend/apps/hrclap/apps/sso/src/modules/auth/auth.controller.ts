import { Controller, Post, Body, HttpCode, HttpStatus, Headers } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hrclap/common/interfaces';
import { JoiPipe } from 'nestjs-joi';
import { AuthService } from './auth.service';
import { RegisterDTO, SignInDTO, VerifyEmailDTO } from './dto';

@ApiBearerAuth(process.env.AUTHORIZATION_KEY)
@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signin')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: `Login account using email and password`,
  })
  public async signIn(@Body(JoiPipe) body: SignInDTO, @Headers() headers: ParameterDecorator): Promise<IResponseHandlerParams> {
    return await this.authService.signIn(body, headers);
  }

  @Post('signup')
  // @UseInterceptors(HTTPInterceptor)
  @ApiOperation({
    summary: `Create an account`,
  })
  public async signUp(@Body(JoiPipe) body: RegisterDTO, @Headers() headers: ParameterDecorator): Promise<IResponseHandlerParams> {
    return await this.authService.signUp(body);
  }

  @Post('signup/verify')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: `Verify contact either email address`,
  })
  public async verifySignUp(@Body(JoiPipe) body: VerifyEmailDTO): Promise<IResponseHandlerParams> {
    return await this.authService.verifySignUp(body);
  }
}

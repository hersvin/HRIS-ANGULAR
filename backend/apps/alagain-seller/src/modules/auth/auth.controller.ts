import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hc-be-common';
import { AuthService } from './auth.service';
import { Controller, Post, Body, Req, Patch, UseInterceptors } from '@nestjs/common';
import { UpdateTokenDTO } from './dto';
import { HTTPInterceptor } from '../../decorators/http.interceptor';

@ApiBearerAuth(process.env.AUTHORIZATION_KEY)
@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Patch('token')
  @UseInterceptors(HTTPInterceptor)
  @ApiOperation({
    summary: `Update token if client side select a property or branch`,
  })
  public async token(@Body() body: UpdateTokenDTO, @Req() req: Request): Promise<IResponseHandlerParams> {
    return this.authService.token(body, req.headers['data'], req.headers);
  }

  // @Post('signin')
  // @ApiOperation({
  //   summary: `Sign In account`,
  // })
  // public async login(@Body() body: LoginAccountDTO, @Req() request: Request): Promise<IResponseHandlerParams> {
  //   return this.authService.login(body, request);
  // }

  // @Post('signup')
  // @ApiOperation({
  //   summary: `Create an account`,
  // })
  // public async create(@Body() body: CreateAccountDTO): Promise<IResponseHandlerParams> {
  //   return this.authService.create(body);
  // }

  // @Post('register/email/verify')
  // @ApiOperation({
  //   summary: `Verify registered email address`,
  // })
  // public async verifyEmailAddress(@Body() body: VerifyRegisteredEmailAddressAccountDTO): Promise<IResponseHandlerParams> {
  //   return this.accountsService.verifyRegisteredEmailAddress(body);
  // }
}

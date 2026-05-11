import { Controller, HttpCode, HttpStatus, Headers, Get, UseInterceptors, Post, Body } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hrclap/common/interfaces';
import { WorkspaceService } from './workspace.service';
import { HTTPInterceptor } from 'apps/hrclap/common/decorators';
import { JoiPipe } from 'nestjs-joi';
import { CreateWorkspaceDTO } from './dto';

@ApiBearerAuth(process.env.AUTHORIZATION_KEY)
@ApiTags('Workspace')
@Controller('workspace')
export class WorkspaceController {
  constructor(private readonly workspaceService: WorkspaceService) {}

  @Get()
  @UseInterceptors(HTTPInterceptor)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: `Fetch workspace`,
  })
  public async signIn(@Headers() headers: ParameterDecorator): Promise<IResponseHandlerParams> {
    return await this.workspaceService.fetch(headers['payload']);
  }

  @Post()
  @UseInterceptors(HTTPInterceptor)
  @ApiOperation({
    summary: `Create a new workspace`,
  })
  public async signUp(@Body(JoiPipe) body: CreateWorkspaceDTO, @Headers() headers: ParameterDecorator): Promise<IResponseHandlerParams> {
    return await this.workspaceService.create(body, headers['payload']);
  }
}

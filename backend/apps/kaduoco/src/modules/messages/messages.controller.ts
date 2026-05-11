import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hc-be-common';
import { MessagesService } from './messages.service';
import { Controller, Post, Body, Headers, Req, Get, Param } from '@nestjs/common';
import { CreateHeadDTO, CreateConversationDTO } from './dto';

@ApiBearerAuth(process.env.AUTHORIZATION_KEY)
@ApiTags('Messages')
@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post('head')
  @ApiOperation({
    summary: `Create head including participants and title of the conversation`,
  })
  public async createHead(@Body() body: CreateHeadDTO): Promise<IResponseHandlerParams> {
    return await this.messagesService.createHead(body);
  }

  @Get('head/:accountId')
  @ApiOperation({
    summary: `Fetch heads by account id`,
  })
  public async fetchHeadsById(@Param('accountId') accountId: string): Promise<IResponseHandlerParams> {
    return await this.messagesService.fetchHeadsById(accountId);
  }

  // @Get('head/:messageHeadId')
  // @ApiOperation({
  //   summary: `Fetch heads`,
  // })
  // public async fetchHeadMembers(@Param('messageHeadId') messageHeadId: string): Promise<IResponseHandlerParams> {
  //   return await this.messagesService.fetchHeadMembers(messageHeadId);
  // }

  @Post('conversation')
  @ApiOperation({
    summary: `Send message to the current conversation`,
  })
  public async createConversation(@Body() body: CreateConversationDTO): Promise<IResponseHandlerParams> {
    return await this.messagesService.createConversation(body);
  }

  @Get('conversation/:messageHeadId')
  @ApiOperation({
    summary: `Fetch conversation by message head id`,
  })
  public async fetchConversationByMessageHeadId(@Param('messageHeadId') messageHeadId: string): Promise<IResponseHandlerParams> {
    return await this.messagesService.fetchConversationByMessageHeadId(messageHeadId);
  }
}

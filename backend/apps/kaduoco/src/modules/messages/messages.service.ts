import { HttpStatus, Injectable } from '@nestjs/common';
import { CreateConversationDTO, CreateHeadDTO } from './dto';
import {
  IResponseHandlerParams,
  ResponseHandlerService,
  KDCAccounts,
  STATUS_CODE,
  KDCMessagesHeads,
  KDCMessagesConversations,
} from 'apps/hc-be-common';
import { ReturnModelType } from '@typegoose/typegoose';
import { InjectModel } from 'nestjs-typegoose';
import { orderBy, sortBy } from 'lodash';

@Injectable()
export class MessagesService {
  constructor(
    @InjectModel(KDCMessagesHeads) private readonly messagesHeads: ReturnModelType<typeof KDCMessagesHeads>,
    @InjectModel(KDCMessagesConversations) private readonly messagesConversations: ReturnModelType<typeof KDCMessagesConversations>,
  ) {}

  public async createHead(body: CreateHeadDTO): Promise<IResponseHandlerParams> {
    try {
      const message = await this.messagesHeads.create({
        title: body.title,
        creator: body.creator,
        members: body.members,
      });
      await this.createConversation({
        messageHeadsId: message._id,
        senderAccountId: body.creator,
        text: body.message,
      });
      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.CREATED,
        statusCode: STATUS_CODE.DATA_CREATED,
        message: 'Message was created',
        data: message,
      });
    } catch (error) {
      return ResponseHandlerService({
        success: false,
        httpCode: HttpStatus.INTERNAL_SERVER_ERROR,
        statusCode: STATUS_CODE.INTERNAL_SERVER_ERROR,
        message: 'Unable to process your data',
        errorDetails: error,
      });
    }
  }

  public async fetchHeadsById(accountId: string): Promise<IResponseHandlerParams> {
    try {
      const heads = await this.messagesHeads
        .find({
          'members.account': { $in: [accountId] },
        })
        .populate([
          {
            path: 'creator',
            model: KDCAccounts,
            select: '_id firstName lastName',
          },
        ])
        .populate([
          {
            path: 'members.account',
            model: KDCAccounts,
            select: '_id firstName lastName',
          },
        ])
        .populate([
          {
            path: 'conversation',
            model: KDCMessagesConversations,
            options: { sort: { createdAt: -1 } },
            select: 'text image account createdAt updatedAt',
          },
        ])
        .lean()
        .limit(10);
      // .sort({ 'conversation.updatedAt': 1 });

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: STATUS_CODE.HAS_DATA,
        data: orderBy(heads, 'conversation.updatedAt', 'desc'),
      });
    } catch (error) {
      console.log(error);
      return ResponseHandlerService({
        success: false,
        httpCode: HttpStatus.INTERNAL_SERVER_ERROR,
        statusCode: STATUS_CODE.INTERNAL_SERVER_ERROR,
        message: 'Unable to process your data',
        errorDetails: error,
      });
    }
  }

  // public async fetchHeadMembers(messageHeadId: string): Promise<IResponseHandlerParams> {
  //   try {
  //     const heads = await this.messageHeads
  //       .find()
  //       .populate([
  //         {
  //           path: 'creator',
  //           model: KDCAccounts,
  //           select: '_id firstName lastName',
  //         },
  //       ])
  //       .populate([
  //         {
  //           path: 'members.account',
  //           model: KDCAccounts,
  //           select: '_id firstName lastName',
  //         },
  //       ]);
  //     // .transform((doc) => {
  //     //   doc.members = doc.members.map((member) => {
  //     //     member.account;
  //     //   });
  //     //   delete doc.members;
  //     //   return doc;
  //     // });
  //     console.log(heads);
  //     return ResponseHandlerService({
  //       success: true,
  //       httpCode: HttpStatus.OK,
  //       statusCode: STATUS_CODE.HAS_DATA,
  //       data: heads,
  //     });
  //   } catch (error) {
  //     console.log(error);
  //     return ResponseHandlerService({
  //       success: false,
  //       httpCode: HttpStatus.INTERNAL_SERVER_ERROR,
  //       statusCode: STATUS_CODE.INTERNAL_SERVER_ERROR,
  //       message: 'Unable to process your data',
  //       errorDetails: error,
  //     });
  //   }
  // }

  public async createConversation(body: CreateConversationDTO): Promise<IResponseHandlerParams> {
    try {
      const message = await this.messagesConversations.create({
        text: body.text,
        head: body.messageHeadsId,
        account: body.senderAccountId,
        reactions: [],
      });
      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.CREATED,
        statusCode: STATUS_CODE.DATA_CREATED,
        message: 'Message was created',
        data: message,
      });
    } catch (error) {
      return ResponseHandlerService({
        success: false,
        httpCode: HttpStatus.INTERNAL_SERVER_ERROR,
        statusCode: STATUS_CODE.INTERNAL_SERVER_ERROR,
        message: 'Unable to process your data',
        errorDetails: error,
      });
    }
  }

  public async fetchConversationByMessageHeadId(messageHeadId: string): Promise<IResponseHandlerParams> {
    try {
      const conversations = await this.messagesConversations
        .find({
          head: messageHeadId,
        })
        .populate([
          {
            path: 'account',
            model: KDCAccounts,
            select: '_id firstName lastName profilePhoto',
          },
        ])
        .sort({ updatedAt: -1 })
        .limit(30);

      return ResponseHandlerService({
        success: true,
        httpCode: HttpStatus.OK,
        statusCode: STATUS_CODE.HAS_DATA,
        data: conversations,
      });
    } catch (error) {
      console.log(error);
      return ResponseHandlerService({
        success: false,
        httpCode: HttpStatus.INTERNAL_SERVER_ERROR,
        statusCode: STATUS_CODE.INTERNAL_SERVER_ERROR,
        message: 'Unable to process your data',
        errorDetails: error,
      });
    }
  }
}

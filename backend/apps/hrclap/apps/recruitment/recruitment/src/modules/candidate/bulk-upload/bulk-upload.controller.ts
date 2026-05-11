import {
  Controller,
  HttpCode,
  HttpStatus,
  Headers,
  Get,
  UseInterceptors,
  Post,
  Body,
  Delete,
  Query,
  Param,
  UploadedFile,
  UploadedFiles,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hrclap/common/interfaces';
import { CandidateBulkUploadService } from './bulk-upload.service';
import { HTTPInterceptor } from 'apps/hrclap/common/decorators';
import { JoiPipe } from 'nestjs-joi';
import { CreateBulkUploadDTO, SoftDeleteBulkUploadDTO } from './dto';

@ApiBearerAuth(process.env.AUTHORIZATION_KEY)
@ApiTags('Candidate / Bulk Upload')
@Controller('candidate')
export class CandidateBulkUploadController {
  constructor(private readonly CandidateBulkUploadService: CandidateBulkUploadService) {}

  @Get('bulk-upload')
  @UseInterceptors(HTTPInterceptor)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: `Fetch created bulk upload`,
  })
  public async fetchBulkUpload(@Headers() headers: ParameterDecorator): Promise<IResponseHandlerParams> {
    console.log(1);
    return await this.CandidateBulkUploadService.fetchBulkUpload(headers['payload']);
  }

  @Get('bulk-upload/:bulkUploadId')
  @UseInterceptors(HTTPInterceptor)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: `Fetch created bulk upload by id`,
  })
  public async fetchById(@Param('bulkUploadId') bulkUploadId: string, @Headers() headers: ParameterDecorator): Promise<IResponseHandlerParams> {
    return await this.CandidateBulkUploadService.fetchById(bulkUploadId, headers['payload']);
  }

  @Get('bulk-upload/:bulkUploadId/:fileId')
  @UseInterceptors(HTTPInterceptor)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: `Fetch created bulk upload by id`,
  })
  public async fetchByFileId(
    @Param('bulkUploadId') bulkUploadId: string,
    @Param('fileId') fileId: string,
    @Headers() headers: ParameterDecorator,
  ): Promise<IResponseHandlerParams> {
    return await this.CandidateBulkUploadService.fetchByFileId(bulkUploadId, fileId, headers['payload']);
  }

  @Post('bulk-upload')
  @UseInterceptors(HTTPInterceptor)
  @ApiOperation({
    summary: `Create a bulk upload process`,
  })
  public async create(@Body(JoiPipe) body: CreateBulkUploadDTO, @Headers() headers: ParameterDecorator): Promise<IResponseHandlerParams> {
    return await this.CandidateBulkUploadService.create(body, headers['payload']);
  }

  // @Delete('bulk-upload')
  // @UseInterceptors(HTTPInterceptor)
  // @ApiOperation({
  //   summary: `Delete a bulk upload`,
  // })
  // public async softDeleteBulkUpload(
  //   @Query() query: SoftDeleteBulkUploadDTO,
  //   @Headers() headers: ParameterDecorator,
  // ): Promise<IResponseHandlerParams> {
  //   return await this.CandidateBulkUploadService.softDeleteBulkUpload(query, headers['payload']);
  // }
}

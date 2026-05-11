import { Controller, HttpCode, HttpStatus, Headers, UseInterceptors, Post, Param, UploadedFiles, UploadedFile } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IResponseHandlerParams } from 'apps/hrclap/common/interfaces';
import { BulkUploadService } from './bulk-upload.service';
import { HTTPInterceptor } from 'apps/hrclap/common/decorators';
import { FileFieldsInterceptor } from '@nestjs/platform-express';

@ApiBearerAuth(process.env.AUTHORIZATION_KEY)
@ApiTags('Bulk Upload')
@Controller('recruitment/candidate/bulk-upload')
export class BulkUploadController {
  constructor(private readonly bulkUploadService: BulkUploadService) {}

  @Post(':bulkUploadId/add-file')
  @UseInterceptors(HTTPInterceptor)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Add file to the created bulk upload',
  })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileFieldsInterceptor([{ name: 'file' }]))
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'file',
          format: 'binary',
        },
      },
    },
  })
  public async addFile(
    @Param('bulkUploadId') bulkUploadId: string,
    @UploadedFiles()
    files: Array<Express.Multer.File>,
    @Headers() headers: ParameterDecorator,
  ): Promise<IResponseHandlerParams> {
    return await this.bulkUploadService.addFile(bulkUploadId, files, headers['payload']);
  }
}

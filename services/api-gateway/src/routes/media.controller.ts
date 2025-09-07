import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import type { Express } from 'express';
import { minio, Audit } from '@common';
import { PrismaClient } from '@db';
import { FileInterceptor } from '@nestjs/platform-express';
import crypto from 'node:crypto';

const prisma = new PrismaClient();

@Controller('media')
export class MediaController {
  @Get('sign-download')
  async signDownload(
    @Query('bucket') bucket: string,
    @Query('key') key: string,
  ) {
    const url = await minio.presignedGetObject(bucket, key, 60 * 10);
    return { url };
  }

  @Post('sign-upload')
  async signUpload(@Query('bucket') bucket: string, @Query('key') key: string) {
    const url = await minio.presignedPutObject(bucket, key, 60 * 10);
    return { url };
  }

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  @Audit('media.ingested')
  async upload(
    @UploadedFile() file: Express.Multer.File,
    @Body()
    body: {
      project_uid: string;
      work_type: string;
      procedure_id?: string;
      team_id?: string;
    },
  ) {
    if (!file) throw new BadRequestException('file missing');
    if (file.size > 15 * 1024 * 1024)
      throw new BadRequestException('file too large');
    if (
      !/^image\/(jpeg|png|webp)$|^video\/(mp4|quicktime)$/.test(file.mimetype)
    )
      throw new BadRequestException('invalid mime');

    const sha256 = crypto
      .createHash('sha256')
      .update(file.buffer)
      .digest('hex');
    const existing = await prisma.media_item.findFirst({
      where: { sha256 },
    } as any);
    if (existing) return existing;

    const bucket = process.env.MINIO_BUCKET_MEDIA || 'hitec-media';
    const key = `${body.project_uid}/${sha256}`;
    await minio.putObject(bucket, key, file.buffer, {
      'Content-Type': file.mimetype,
    });

    // TODO: generate thumbnails via media-ingestor service; store s3_thumb when ready
    const created = await prisma.media_item.create({
      data: {
        project_uid: body.project_uid,
        work_type: body.work_type,
        s3_path: `${bucket}/${key}`,
        captured_by: 'api',
        captured_at: new Date() as any,
        sha256,
      },
    } as any);
    return created;
  }

  @Get(':id')
  async getById(@Param('id') id: string) {
    const item = await prisma.media_item.findUnique({
      where: { media_id: id },
    } as any);
    if (!item) throw new BadRequestException('not found');
    const [bucket, ...rest] = String(item.s3_path).split('/');
    const key = rest.join('/');
    const url = await minio.presignedGetObject(bucket, key, 60 * 10);
    return { url };
  }
}

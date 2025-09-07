import {
  Body,
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { PrismaClient } from '@db';
import { parse } from 'csv-parse/sync';

const prisma = new PrismaClient();

@Controller('work')
export class WorkController {
  @Post('import')
  @UseInterceptors(FileInterceptor('file'))
  async importCsv(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { project_uid?: string },
  ) {
    if (!file?.buffer) return { imported: 0 };
    const records = parse(file.buffer.toString('utf8'), {
      columns: true,
      skip_empty_lines: true,
    });
    let imported = 0;
    for (const r of records as any[]) {
      const project_uid = r.project_uid || body.project_uid;
      await prisma.work_event.create({
        data: {
          project_uid,
          type: r.type || 'work',
          occurred_at: r.occurred_at
            ? (new Date(r.occurred_at) as any)
            : (new Date() as any),
          actor: r.actor || null,
          payload: r.payload ? JSON.parse(r.payload) : null,
        },
      } as any);
      imported++;
    }
    return { imported };
  }
}

import {
  BadRequestException,
  Body,
  Controller,
  NotFoundException,
  Post,
} from '@nestjs/common';
import { PrismaClient } from '@db';

const prisma = new PrismaClient();

function ensureEnabled() {
  if (process.env.E2E_MODE !== '1') throw new NotFoundException();
}

@Controller('__e2e__')
export class E2eController {
  @Post('project')
  async createProject(@Body() body: { name: string; client?: string }) {
    ensureEnabled();
    const p = await prisma.project.create({
      data: { name: body.name, client: body.client },
    } as any);
    return p;
  }

  @Post('media')
  async createMedia(
    @Body() body: { project_uid: string; work_type: string; s3_path?: string },
  ) {
    ensureEnabled();
    if (!body.project_uid) throw new BadRequestException('project_uid');
    const m = await prisma.media_item.create({
      data: {
        project_uid: body.project_uid,
        work_type: body.work_type || 'inspection',
        s3_path: body.s3_path || 'hitec-media/e2e.jpg',
        captured_by: 'e2e',
        captured_at: new Date() as any,
      },
    } as any);
    return m;
  }

  @Post('vision-label')
  async seedVisionLabel(
    @Body()
    body: {
      media_id: string;
      label: string;
      confidence?: number;
      assigned_by?: string;
      review_status?: string;
      model_version?: string;
    },
  ) {
    ensureEnabled();
    const vl = await prisma.vision_label.create({
      data: {
        media_id: body.media_id,
        model: 'e2e',
        label: body.label,
        confidence: body.confidence ?? 0.9,
        assigned_by: body.assigned_by ?? 'ai',
        review_status: body.review_status ?? 'pending',
        model_version: body.model_version ?? 'e2e-1',
      },
    } as any);
    return vl;
  }

  @Post('spec-chunk')
  async seedSpecChunk(
    @Body()
    body: {
      project_uid: string;
      text: string;
      embedding: number[];
      doc_uri?: string;
      page_no?: number;
    },
  ) {
    ensureEnabled();
    const sc = await prisma.spec_chunk.create({
      data: {
        project_uid: body.project_uid,
        text: body.text,
        section: null,
        embedding: body.embedding as unknown as any,
        doc_uri: body.doc_uri ?? null,
        page_no: body.page_no ?? null,
      },
    } as any);
    return sc;
  }

  @Post('comms')
  async seedComms(
    @Body() body: { project_uid?: string; subject: string; body?: string },
  ) {
    ensureEnabled();
    const cm = await prisma.comms_message.create({
      data: {
        project_uid: body.project_uid ?? null,
        channel: 'email',
        sender: 'test@example.com',
        recipient: 'dest@example.com',
        body: body.body ?? '',
        metadata: { subject: body.subject },
      },
    } as any);
    return cm;
  }
}

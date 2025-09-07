import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { PrismaClient } from '@db';

const prisma = new PrismaClient();

@Controller('projects')
export class ProjectsController {
  @Get()
  async list() {
    return prisma.project.findMany({ orderBy: { created_at: 'desc' } } as any);
  }

  @Post()
  async create(@Body() body: { name: string; client?: string }) {
    return prisma.project.create({
      data: { name: body.name, client: body.client },
    } as any);
  }

  @Get(':id')
  async get(@Param('id') id: string) {
    return prisma.project.findUnique({ where: { project_uid: id } } as any);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() body: { name?: string; client?: string },
  ) {
    return prisma.project.update({
      where: { project_uid: id },
      data: body,
    } as any);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return prisma.project.delete({ where: { project_uid: id } } as any);
  }
}

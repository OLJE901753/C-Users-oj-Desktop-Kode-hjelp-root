import { Body, Controller, Post } from '@nestjs/common';
import { PrismaClient } from '@db';
const prisma = new PrismaClient();

@Controller('comms')
export class CommsController {
  @Post('assign')
  async assign(@Body() body: { message_id: string; project_uid: string }) {
    const { message_id, project_uid } = body;
    return prisma.comms_message.update({
      where: { message_id },
      data: { project_uid },
    } as any);
  }
}

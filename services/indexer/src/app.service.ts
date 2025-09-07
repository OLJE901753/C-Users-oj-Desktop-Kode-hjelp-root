import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaClient } from '@db';
import { connect } from 'nats';

@Injectable()
export class AppService {
  private readonly logger = new Logger(AppService.name);
  private prisma = new PrismaClient();

  @Cron('*/30 * * * * *')
  async indexTick() {
    // Find unindexed spec chunks or media to embed
    const todo = await this.prisma.$queryRaw<
      any[]
    >`SELECT chunk_id AS id, text FROM spec_chunk LIMIT 10`;
    if (todo.length === 0) return;
    // TODO: call embedding provider (OpenAI/Local) to get vectors
    this.logger.log(`Indexing ${todo.length} chunks`);
    const nc = await connect({
      servers: process.env.NATS_URL || 'nats://localhost:4222',
    });
    for (const t of todo) {
      nc.publish(
        'indexer.events',
        new TextEncoder().encode(
          JSON.stringify({ kind: 'spec_chunk', id: t.id }),
        ),
      );
    }
    await nc.drain();
  }
}

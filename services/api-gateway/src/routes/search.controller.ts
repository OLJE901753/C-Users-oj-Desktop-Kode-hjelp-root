import { Controller, Get, Query } from '@nestjs/common';
import { PrismaClient } from '@db';
const prisma = new PrismaClient();

@Controller('search')
export class SearchController {
  @Get()
  async search(@Query('q') q: string, @Query('limit') limit = 10) {
    if (!q) return [];
    // Assume q is a JSON array of numbers representing the embedding
    const vec = JSON.parse(q) as number[];
    const results = await prisma.$queryRaw<any[]>`
      SELECT chunk_id AS id, 'spec' AS kind, text, (embedding <=> ${vec}) AS distance
      FROM spec_chunk
      ORDER BY embedding <=> ${vec}
      LIMIT ${Number(limit)}
    `;
    return results;
  }
}

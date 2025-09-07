import { Controller, Get, Query } from '@nestjs/common';
import { PrismaClient } from '@db';
const prisma = new PrismaClient();

@Controller('leaderboard')
export class LeaderboardController {
  @Get()
  async leaderboard(@Query('limit') limit = 10) {
    const res = await prisma.$queryRaw<any[]>`
      SELECT user_id, AVG(score) AS avg_score, COUNT(*) AS attempts
      FROM quiz_attempt
      GROUP BY user_id
      ORDER BY avg_score DESC
      LIMIT ${Number(limit)}
    `;
    return res;
  }
}
